import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
test("standalone HTML embeds all scripts and styles with valid module syntax", () => {
  execFileSync(process.execPath, ["scripts/build.js"]);
  const html = readFileSync("dist/index.html", "utf8");
  assert.doesNotMatch(html, /<script[^>]* src=|<link[^>]*stylesheet/);
  const js = html.match(/<script type="module">([\s\S]+)<\/script>/)[1];
  assert.doesNotMatch(js, /^import /m);
  execFileSync(process.execPath, ["--input-type=module", "--check"], {
    input: js,
  });
});
