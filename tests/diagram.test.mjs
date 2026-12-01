import test from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
const { DIAGRAM_POLICY } = await import("../app/frontend/diagram.js");

// DOMPurify does not behave like a browser on Happy DOM, so this pins the
// policy; docs/testing.md covers the browser check of the rendered result.
test("the diagram policy keeps HTML labels inside foreignObject", () => {
  assert.equal(DIAGRAM_POLICY.USE_PROFILES.html, true);
  assert.ok(DIAGRAM_POLICY.ADD_TAGS.includes("foreignObject"));
  assert.equal(DIAGRAM_POLICY.HTML_INTEGRATION_POINTS.foreignobject, true);
});

test("the diagram policy does not allow scripts or extra attributes", () => {
  assert.deepEqual(DIAGRAM_POLICY.ADD_TAGS, ["foreignObject"]);
  for (const option of ["ADD_ATTR", "ALLOW_UNKNOWN_PROTOCOLS", "ALLOWED_URI_REGEXP"])
    assert.equal(option in DIAGRAM_POLICY, false);
});
