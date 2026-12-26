/**
 * Execute every example on the site with the tool it claims to be written for,
 * and check that they all produce the HTML printed under the comparison.
 *
 *   npm run verify             every example
 *   npm run verify -- loops    examples whose name contains "loops"
 */
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { loadAllExamples, TOOLS } from "../src/_lib/examples.js";
import { BATCHES, render, renderBatch, typecheckMotion } from "./engines.js";
import { normalize } from "./html.js";

const WORK = join(import.meta.dirname, "../.verify");
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });

const filter = process.argv[2] ?? "";
const examples = loadAllExamples().filter(({ id }) => id.includes(filter));
const failures = [];
const skipped = [];
let passed = 0;

const textOnly = (html) => normalize(html).replace(/<[^>]*>/g, "").replace(/\s+/g, "");

function check(example, tool, html) {
  // React Native and Ink have no HTML, so only what the reader sees has to agree.
  const read = tool === "native" || tool === "ink" ? textOnly : normalize;
  const [got, want] = [read(html, example), read(example.expect, example)];
  if (got === want) passed++;
  else failures.push(`${example.id} / ${TOOLS[tool]?.name ?? "the lesson's own runtime"}\n    expected ${want}\n    received ${got}`);
}

const jobs = examples.flatMap((example) =>
  Object.entries(example.tools).map(([tool, entry]) => ({ example, tool, id: example.id, data: example.data, ...entry })),
);
const runnable = jobs.filter((job) => !job.static);

for (const [batchTool, { hint }] of Object.entries(BATCHES)) {
  const batch = runnable.filter(({ tool }) => tool === batchTool);
  if (!batch.length) continue;
  const { name } = TOOLS[batchTool];
  const results = renderBatch(batchTool, batch);
  if (results.unavailable) {
    skipped.push(`${name}, ${batch.length} examples: ${results.unavailable} (${hint})`);
    continue;
  }
  results.forEach(({ html, error }, index) => {
    if (error) failures.push(`${batch[index].id} / ${name}\n    ${error}`);
    else check(batch[index].example, batchTool, html);
  });
}

for (const job of runnable.filter(({ tool }) => !(tool in BATCHES) && tool !== "motion")) {
  try {
    check(job.example, job.tool, await render(job.tool, job));
  } catch (error) {
    failures.push(`${job.id} / ${TOOLS[job.tool].name}\n    ${error.message.split("\n").slice(0, 4).join("\n    ")}`);
  }
}

// The runtime printed in full in the "runtimes" lesson has to work too: run the SSX snippets with it.
for (const job of runnable.filter(({ tool, id }) => tool === "ssx" && id !== "raw-html")) {
  try {
    check(job.example, "tiny", await render("tiny", job));
  } catch (error) {
    failures.push(`${job.id} / the lesson's own runtime\n    ${error.message}`);
  }
}

const motion = runnable.filter(({ tool }) => tool === "motion");
if (motion.length) {
  const errors = typecheckMotion(motion);
  if (errors) failures.push(`Motion Canvas type check\n    ${errors.trim().replaceAll("\n", "\n    ")}`);
  else passed += motion.length;
}

for (const failure of failures) console.error(`✗ ${failure}\n`);
for (const skip of skipped) console.warn(`! Skipped ${skip}`);
console.log(`${passed} snippets passed, ${failures.length} failed, ${jobs.length - runnable.length} shown without being run.`);
process.exit(failures.length ? 1 : 0);
