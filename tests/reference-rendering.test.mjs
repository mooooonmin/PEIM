import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { Window } from "happy-dom";

// Mermaid needs a DOM when it parses labels.
const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
const { default: mermaid } = await import("mermaid");
const { parseMarkdown, resolveWikiLinks } = await import("../app/frontend/markdown.js");
mermaid.initialize({ startOnLoad: false });

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const ANSWER_DIRECTORY = "public/data/answers";

async function displayedReferences() {
  const edits = await readJson("app/reference_edits.json");
  const references = [];
  for (const file of await readdir(ANSWER_DIRECTORY)) {
    const answers = await readJson(`${ANSWER_DIRECTORY}/${file}`);
    for (const [topicId, variants] of Object.entries(answers))
      for (const [variant, original] of Object.entries(variants))
        references.push({
          name: `${topicId}/${variant}`,
          body: resolveWikiLinks(edits[topicId]?.[variant]?.body ?? original),
        });
  }
  return references;
}
const references = await displayedReferences();

test("a single tilde range stays plain text", () => {
  const html = parseMarkdown("SATA 3.1~3.5(2011~2020), 5~10%·20~30%");
  assert.doesNotMatch(html, /<del>/);
  assert.match(html, /3\.1~3\.5\(2011~2020\), 5~10%·20~30%/);
});

test("double tildes still mark deleted text", () => {
  assert.match(parseMarkdown("~~삭제~~ 유지"), /<del>삭제<\/del> 유지/);
});

test("no displayed reference is struck through by accident", () => {
  const struck = references
    .filter(({ body }) => parseMarkdown(body).includes("<del>"))
    .map(({ name }) => name);
  assert.deepEqual(struck, []);
});

test("every displayed Mermaid diagram parses", async () => {
  const diagrams = references.flatMap(({ name, body }) =>
    [...body.matchAll(/```mermaid\r?\n([\s\S]*?)```/g)].map((match) => ({
      name,
      source: match[1],
    })),
  );
  assert.ok(diagrams.length > 0);
  const broken = [];
  for (const { name, source } of diagrams) {
    try {
      await mermaid.parse(source);
    } catch (error) {
      broken.push(`${name}: ${String(error.message).split("\n")[0]}`);
    }
  }
  assert.deepEqual(broken, []);
});
