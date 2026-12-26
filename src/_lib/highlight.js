/**
 * The site's own syntax highlighter.
 *
 * Ordinary highlighters colour tokens. This one also tracks *mode*: whether each
 * character is markup or code. The stylesheet tints code yellow and leaves markup
 * white, so a template reads as a white page with yellow holes, and a JSX file
 * reads as a yellow page with white cut-outs.
 *
 * It runs at build time for every snippet and in the browser for the live editor,
 * so it has no dependencies. It is a scanner, not a parser: good enough to colour
 * teaching-sized snippets, not to validate them.
 */

const MARKUP = "m";
const CODE = "c";

const JS_WORDS = new Set(
  ("async await break case catch class const continue default delete do else export extends false finally for from " +
    "function if import in instanceof let new null of return static super switch this throw true try " +
    "typeof undefined var void while yield").split(" "),
);
const TEMPLATE_WORDS = new Set(
  ("and as assign block call capture caller comment elif else elsif embed empty end endassign endblock endcall endcapture " +
    "endcomment endembed endfor endif endmacro endset endunless extends filter for from if import in include is " +
    "macro not or raw render safe set super unless with only true false none nil each").split(" "),
);
const PHP_WORDS = new Set("as echo else false fn foreach function if match new null return static true use".split(" "));
const ELIXIR_WORDS = new Set("and do else end false fn for if in nil not or true".split(" "));
const GO_WORDS = new Set("else false for func if import nil package range return struct switch templ true type var".split(" "));
const PYTHON_WORDS = new Set("and as class def else False for from if import in is lambda None not or return True".split(" "));

/** Languages whose holes don't hold JavaScript. */
const WORDS = { blade: PHP_WORDS, heex: ELIXIR_WORDS, templ: GO_WORDS, python: PYTHON_WORDS };

/** How each markup-first language opens and closes its code holes. */
const DELIMITERS = {
  jinja: [["{#", "#}", "comment"], ["{%", "%}"], ["{{", "}}"]],
  nunjucks: [["{#", "#}", "comment"], ["{%", "%}"], ["{{", "}}"]],
  twig: [["{#", "#}", "comment"], ["{%", "%}"], ["{{", "}}"]],
  liquid: [["{%", "%}"], ["{{", "}}"]],
  handlebars: [["{{!--", "--}}", "comment"], ["{{!", "}}", "comment"], ["{{{", "}}}"], ["{{", "}}"]],
  ejs: [["<%#", "%>", "comment"], ["<%-", "%>"], ["<%=", "%>"], ["<%", "%>"]],
  blade: [["{{--", "--}}", "comment"], ["{!!", "!!}"], ["{{", "}}"], ["<?php", "?>"]],
  vue: [["{{", "}}"]],
  svelte: [["{", "}"]],
  astro: [["{", "}"]],
  heex: [["{", "}"]],
  marko: [["${", "}"]],
  html: [],
};

const TEMPLATE_LANGS = new Set(["jinja", "nunjucks", "twig", "liquid", "handlebars"]);
/** Files that are code on the outside, with markup in it. */
const JS_LANGS = new Set(["js", "jsx", "ts", "tsx", "json", "tsrx", "templ", "python"]);

/** Lines of code that stand between tags without a hole around them. */
const STATEMENTS = {
  tsrx: /(?:\} )?@\w+[^\n]*\{|\}/y,
  templ: /(?:for|if|switch)\b[^\n]*\{|\} else[^\n]*\{|@\w[^\n]*|\}/y,
};

class Scanner {
  constructor(src, lang) {
    this.src = src;
    this.lang = lang;
    this.i = 0;
    this.out = [];
    this.words = WORDS[lang] ?? (TEMPLATE_LANGS.has(lang) ? TEMPLATE_WORDS : JS_WORDS);
    this.delimiters = DELIMITERS[lang] ?? [];
  }

  at(text) {
    return this.src.startsWith(text, this.i);
  }

  match(regex) {
    regex.lastIndex = this.i;
    return regex.exec(this.src)?.[0];
  }

  take(text, cls, mode) {
    if (text) this.out.push([text, cls, mode]);
    this.i += text.length;
  }

  until(end) {
    const stop = this.src.indexOf(end, this.i);
    return this.src.slice(this.i, stop < 0 ? undefined : stop + end.length);
  }

  /** Scan code until `end` appears outside any nested bracket. */
  code(end, words = this.words) {
    const { src } = this;
    const js = words === JS_WORDS || this.lang === "templ";
    const python = words === PYTHON_WORDS;
    // An EJS tag may open a bracket that another tag closes.
    const nests = end !== "%>";
    let depth = 0;
    let afterValue = false;
    while (this.i < src.length) {
      if (end && (depth === 0 || !nests) && this.at(end)) return;
      const ch = src[this.i];
      let text;
      if ((text = this.match(/\s+/y))) {
        this.take(text, "", CODE);
      } else if (js && this.at("//")) {
        this.take(this.match(/[^\n]*/y), "com", CODE);
      } else if (js && this.at("/*")) {
        this.take(this.until("*/"), "com", CODE);
      } else if (python && (text = this.match(/t("""|")/y))) {
        this.take(text, "str", CODE);
        this.children(text.slice(1));
        this.take(text.slice(1), "str", CODE);
        afterValue = true;
      } else if (js && ch === "`") {
        this.template();
        afterValue = true;
      } else if ((text = this.match(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y))) {
        this.take(text, "str", CODE);
        afterValue = true;
      } else if (js && ch === "<" && end !== "</script>" && nests && !afterValue && this.match(/<(?:[A-Za-z_$][\w$.:-]*(?=[\s/>])|(?=>))/y) !== undefined) {
        this.element();
        afterValue = true;
      } else if ((text = this.match(/\d[\w.]*/y))) {
        this.take(text, "num", CODE);
        afterValue = true;
      } else if ((text = this.match(/[A-Za-z_$][\w$]*/y))) {
        const property = src[this.i - 1] === ".";
        const keyword = !property && words.has(text) && !(text === "templ" && this.at("templ."));
        this.take(text, keyword ? "kw" : "", CODE);
        afterValue = !keyword;
      } else {
        if ("({[".includes(ch)) depth++;
        if (")}]".includes(ch)) depth--;
        afterValue = ch === ")" || ch === "]";
        this.take(this.at("=>") ? "=>" : ch, "p", CODE);
      }
    }
  }

  template() {
    let text = "`";
    let j = this.i + 1;
    const flush = () => {
      this.take(text, "str", CODE);
      text = "";
    };
    while (j < this.src.length) {
      if (this.src[j] === "\\") {
        text += this.src.slice(j, j + 2);
        j += 2;
      } else if (this.src.startsWith("${", j)) {
        flush();
        this.take("${", "p", CODE);
        this.code("}");
        this.take(this.src.slice(this.i, this.i + 1), "p", CODE);
        j = this.i;
      } else {
        text += this.src[j];
        if (this.src[j++] === "`") break;
      }
    }
    flush();
  }

  /** A `{ … }` hole inside JSX, Svelte or Astro markup. */
  hole() {
    this.take("{", "d", CODE);
    const block = this.lang === "svelte" && this.match(/[#:/@]\w+( if)?/y);
    if (block) this.take(block, "kw", CODE);
    this.code("}");
    this.take(this.src.slice(this.i, this.i + 1), "d", CODE);
  }

  /** One JSX element, including its children. */
  element() {
    this.take("<", "p", MARKUP);
    this.tagName();
    if (!this.attributes()) return;
    this.children();
    if (!this.at("</")) return;
    this.take("</", "p", MARKUP);
    this.tagName();
    this.take(this.match(/\s*>?/y), "p", MARKUP);
  }

  /** What can stand between two tags: text, holes and more tags. */
  children(end = "</") {
    const statements = STATEMENTS[this.lang];
    while (this.i < this.src.length && !this.at("</") && !this.at(end)) {
      let text;
      if (statements && (text = this.match(statements))) this.statement(text);
      else if (this.at("{")) this.hole();
      else if (this.at("<")) this.element();
      else if (statements) this.take(this.match(/\s+|[^<{\s][^<{\n]*/y), "", MARKUP);
      else this.take(this.match(this.lang === "python" ? /"|[^<{"]+/y : /[^<{]+/y), "", MARKUP);
    }
  }

  /** Scan a known piece of text as code. */
  statement(text) {
    const inner = new Scanner(text, this.lang);
    if (this.at("@") || text.startsWith("} @")) {
      const [name] = /^(?:\} )?@\w+/.exec(text);
      inner.take(name, "kw", CODE);
    }
    inner.code();
    this.out.push(...inner.out);
    this.i += text.length;
  }

  tagName() {
    if (this.lang === "python" && this.at("{")) return this.hole();
    if (this.lang === "marko" && this.delimited()) return;
    const name = this.match(/[\w$.:@-]+/y) ?? "";
    this.take(name, /^[A-Z@:]|\.|^x-/.test(name) ? "comp" : "tag", MARKUP);
  }

  /** Scan up to the end of an opening tag. Returns false if it closed itself. */
  attributes() {
    const { src } = this;
    while (this.i < src.length) {
      let text;
      if (this.delimited()) continue;
      if ((text = this.match(/\s+/y))) this.take(text, "", MARKUP);
      else if (this.at("/>")) return this.take("/>", "p", MARKUP), false;
      else if (this.at(">")) return this.take(">", "p", MARKUP), true;
      else if (this.at("{")) this.hole();
      else if (this.at('"') || this.at("'")) this.quoted();
      else if (this.lang === "vue" && (text = this.match(/(?:v-|[:@#])[\w:.-]*/y))) this.directive(text);
      else if (this.lang === "blade" && (text = this.match(/:[\w:.-]+(?==)/y))) this.directive(text);
      else if (this.lang === "heex" && (text = this.match(/:\w+(?==)/y))) this.take(text, "kw", CODE);
      else if (this.lang === "marko" && (text = this.match(/\|[^|]*\|/y))) this.statement(text);
      else if (this.lang === "marko" && (text = this.match(/=[^\s">][^\s>]*/y))) this.statement(text);
      else if ((text = this.match(/[^\s=/>"'{]+/y))) this.take(text, "attr", MARKUP);
      else this.take(src[this.i], "p", MARKUP);
    }
    return true;
  }

  /** Vue and Blade put code in attributes, so tint the whole directive. */
  directive(name) {
    this.take(name, "kw", CODE);
    if (!this.at('="')) return;
    this.take('="', "p", CODE);
    this.code('"');
    this.take('"', "p", CODE);
  }

  quoted() {
    const quote = this.src[this.i];
    let text = quote;
    const flush = () => {
      this.take(text, "str", MARKUP);
      text = "";
    };
    while (this.i + text.length < this.src.length) {
      const j = this.i + text.length;
      const holeHere = JS_LANGS.has(this.lang) ? undefined : this.delimiters.find(([open]) => this.src.startsWith(open, j));
      if (holeHere) {
        flush();
        this.delimited();
        continue;
      }
      text += this.src[j];
      if (this.src[j] === quote) break;
    }
    flush();
  }

  /** A template-language hole at the cursor, if there is one. */
  delimited() {
    if (JS_LANGS.has(this.lang)) return false;
    if (this.lang === "blade" && this.at("@")) return this.bladeDirective();
    const found = this.delimiters.find(([open]) => this.at(open));
    if (!found) return false;
    const [open, close, kind] = found;
    if (open === "{") {
      this.hole();
      return true;
    }
    if (kind === "comment") {
      this.take(this.until(close), "com", CODE);
      return true;
    }
    this.take(open, "d", CODE);
    if (this.at("-")) this.take("-", "d", CODE);
    const tag = this.lang === "handlebars" ? this.match(/[#/>^]\s*[\w-]+/y) : undefined;
    if (tag) this.take(tag, "kw", CODE);
    this.code(this.src.slice(this.i).search(new RegExp(`^[^\\n]*?-${close}`)) === 0 ? `-${close}` : close);
    if (this.at("-")) this.take("-", "d", CODE);
    this.take(this.src.slice(this.i, this.i + close.length), "d", CODE);
    return true;
  }

  /** `@if (…)`, `@endif` and so on: a word, and perhaps some PHP in brackets after it. */
  bladeDirective() {
    const name = this.match(/@\w+/y);
    if (!name) return false;
    this.take(name, "kw", CODE);
    if (name === "@php") this.code("@endphp");
    const open = this.match(/ ?\(/y);
    if (!open) return true;
    this.take(open, "p", CODE);
    this.code(")");
    this.take(")", "p", CODE);
    return true;
  }

  /** A markup-first document. */
  markup() {
    if (this.lang === "astro" && this.at("---")) {
      this.take("---", "d", CODE);
      this.code("---");
      this.take("---", "d", CODE);
    }
    while (this.i < this.src.length) {
      if (this.delimited()) continue;
      let text;
      if (this.lang === "marko" && (text = this.match(/import [^\n]*/y))) this.statement(text);
      else if (this.at("<!--")) this.take(this.until("-->"), "com", MARKUP);
      else if ((text = this.match(/<\/?(?=[A-Za-z!>.:@$])/y))) {
        this.take(text, "p", MARKUP);
        const name = this.match(/[\w$.:-]*/y);
        this.tagName();
        const open = this.attributes();
        if (open && text === "<" && name === "script") this.code("</script>", JS_WORDS);
      } else {
        const next = this.src.slice(this.i + 1).search(this.lang === "blade" ? /[<{@]/ : this.lang === "marko" ? /[<$]/ : /[<{]/);
        this.take(next < 0 ? this.src.slice(this.i) : this.src.slice(this.i, this.i + 1 + next), "", MARKUP);
      }
    }
  }

  run() {
    if (isMarkupOnly(this.src, this.lang)) this.children();
    if (JS_LANGS.has(this.lang)) this.code();
    else if (this.lang in DELIMITERS) this.markup();
    else this.take(this.src, "", MARKUP);
    return this.out;
  }
}

/** @returns {[text: string, cls: string, mode: "m" | "c"][]} */
export function scan(source, lang) {
  return new Scanner(source, lang).run();
}

/** A JSX snippet that starts with a tag or a hole is a piece of markup, not a whole file. */
const isMarkupOnly = (source, lang) => /^[jt]sx$/.test(lang) && /^\s*[<{]/.test(source);

/** What surrounds everything else: templates are pages of markup, JavaScript files are code. */
export function hostMode(source, lang) {
  if (isMarkupOnly(source, lang)) return MARKUP;
  return JS_LANGS.has(lang) ? scan(source, lang).at(-1)?.[2] ?? CODE : MARKUP;
}

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Highlight to HTML: one block per line, one run per mode, one span per token. */
export function highlight(source, lang) {
  const lines = [[]];
  const ends = [];
  for (const [text, cls, mode] of scan(source, lang)) {
    text.split("\n").forEach((part, index) => {
      if (index > 0) {
        ends.push(mode);
        lines.push([]);
      }
      if (part) lines.at(-1).push([part, cls, mode]);
    });
  }
  const host = hostMode(source, lang);
  return lines
    .map((tokens, index) => {
      const end = ends[index] ?? host;
      // Indentation in front of a tag looks like part of the tag.
      if (tokens.length > 1 && !tokens[0][0].trim() && tokens[1][2] === MARKUP) tokens[0][2] = MARKUP;
      let html = "";
      let current = "";
      for (const [text, cls, mode] of tokens) {
        if (mode !== current) {
          html += `${current && "</span>"}<span class="${mode}">`;
          current = mode;
        }
        html += cls ? `<span class="${cls}">${escape(text)}</span>` : escape(text);
      }
      if (current) html += "</span>";
      return `<span class="line ${end}">${html}\n</span>`;
    })
    .join("");
}
