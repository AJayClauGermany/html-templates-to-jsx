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
  ("and as assign block call capture caller comment elif else elsif empty end endassign endblock endcall endcapture " +
    "endcomment endfor endif endmacro endset endunless extends filter for from if import in include is " +
    "macro not or raw render safe set super unless with only true false none nil each").split(" "),
);

/** How each markup-first language opens and closes its code holes. */
const DELIMITERS = {
  jinja: [["{#", "#}", "comment"], ["{%", "%}"], ["{{", "}}"]],
  nunjucks: [["{#", "#}", "comment"], ["{%", "%}"], ["{{", "}}"]],
  liquid: [["{%", "%}"], ["{{", "}}"]],
  handlebars: [["{{!--", "--}}", "comment"], ["{{!", "}}", "comment"], ["{{{", "}}}"], ["{{", "}}"]],
  vue: [["{{", "}}"]],
  svelte: [["{", "}"]],
  astro: [["{", "}"]],
  html: [],
};

const TEMPLATE_LANGS = new Set(["jinja", "nunjucks", "liquid", "handlebars"]);
const JS_LANGS = new Set(["js", "jsx", "ts", "tsx", "json"]);

class Scanner {
  constructor(src, lang) {
    this.src = src;
    this.lang = lang;
    this.i = 0;
    this.out = [];
    this.words = TEMPLATE_LANGS.has(lang) ? TEMPLATE_WORDS : JS_WORDS;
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
    const js = words === JS_WORDS;
    let depth = 0;
    let afterValue = false;
    while (this.i < src.length) {
      if (end && depth === 0 && this.at(end)) return;
      const ch = src[this.i];
      let text;
      if ((text = this.match(/\s+/y))) {
        this.take(text, "", CODE);
      } else if (js && this.at("//")) {
        this.take(this.match(/[^\n]*/y), "com", CODE);
      } else if (js && this.at("/*")) {
        this.take(this.until("*/"), "com", CODE);
      } else if (js && ch === "`") {
        this.template();
        afterValue = true;
      } else if ((text = this.match(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y))) {
        this.take(text, "str", CODE);
        afterValue = true;
      } else if (js && ch === "<" && end !== "</script>" && !afterValue && this.match(/<(?:[A-Za-z_$][\w$.:-]*(?=[\s/>])|(?=>))/y) !== undefined) {
        this.element();
        afterValue = true;
      } else if ((text = this.match(/\d[\w.]*/y))) {
        this.take(text, "num", CODE);
        afterValue = true;
      } else if ((text = this.match(/[A-Za-z_$][\w$]*/y))) {
        const property = src[this.i - 1] === ".";
        const keyword = !property && words.has(text);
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
  children() {
    while (this.i < this.src.length && !this.at("</")) {
      if (this.at("{")) this.hole();
      else if (this.at("<")) this.element();
      else this.take(this.match(/[^<{]+/y), "", MARKUP);
    }
  }

  tagName() {
    const name = this.match(/[\w$.:-]+/y) ?? "";
    this.take(name, /^[A-Z]|\./.test(name) ? "comp" : "tag", MARKUP);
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
      else if ((text = this.match(/[^\s=/>"'{]+/y))) this.take(text, "attr", MARKUP);
      else this.take(src[this.i], "p", MARKUP);
    }
    return true;
  }

  /** Vue puts code in attributes, so tint the whole directive. */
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
      if (this.at("<!--")) this.take(this.until("-->"), "com", MARKUP);
      else if ((text = this.match(/<\/?(?=[A-Za-z!>])/y))) {
        this.take(text, "p", MARKUP);
        const name = this.match(/[\w$.:-]*/y);
        this.tagName();
        const open = this.attributes();
        if (open && text === "<" && name === "script") this.code("</script>", JS_WORDS);
      } else {
        const next = this.src.slice(this.i + 1).search(/[<{]/);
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
