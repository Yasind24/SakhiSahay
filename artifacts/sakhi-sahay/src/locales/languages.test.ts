import assert from "node:assert/strict";
import test from "node:test";
import { isLanguage, messages, names } from "./index";

test("every selectable language has complete messages and preserves call numbers", () => {
  for (const code of Object.keys(names)) {
    assert.ok(isLanguage(code));
    const labels = messages[code];
    assert.deepEqual(
      Object.keys(labels).sort(),
      Object.keys(messages.en).sort(),
    );
    for (const [key, text] of Object.entries(labels)) {
      assert.ok(text.trim(), code + "." + key);
    }
    assert.equal(labels.call.split("{number}").length, 2);
    assert.match(labels.danger, /112/);
    assert.match(labels.call181, /181/);
  }
  assert.equal(isLanguage(null), false);
  assert.equal(isLanguage("constructor"), false);
});
