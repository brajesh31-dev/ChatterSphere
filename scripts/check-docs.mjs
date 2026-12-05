import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
  encoding: "utf8",
}).split("\0").filter((path) => path.endsWith(".md"));
const anchors = new Map();

function textWithoutFences(text) {
  return text.replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```\s*$/gm, "");
}

function headingAnchors(path) {
  if (!anchors.has(path)) {
    const content = textWithoutFences(readFileSync(path, "utf8"));
    const headings = [...content.matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) =>
      match[1].trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s+/g, "-"));
    anchors.set(path, new Set(headings));
  }
  return anchors.get(path);
}

for (const file of files) {
  if (!existsSync(file)) continue;
  const content = readFileSync(file, "utf8");
  const prose = textWithoutFences(content);
  const headings = [...prose.matchAll(/^#{1,6}\s+(.+)$/gm)].length;
  const mermaid = [...content.matchAll(/^```mermaid\s*$/gm)].length;
  let checked = 0;
  assert.ok(headings, file + " has no heading");
  for (const match of prose.matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^[a-z]+:/i.test(target)) continue;
    const [relativePath, anchor] = target.split("#", 2);
    const local = relativePath ? resolve(dirname(file), decodeURIComponent(relativePath)) : resolve(file);
    assert.ok(existsSync(local), file + " links to missing " + target);
    if (anchor && local.endsWith(".md")) {
      assert.ok(headingAnchors(local).has(decodeURIComponent(anchor)), file + " links to missing anchor " + target);
    }
    checked++;
  }
  console.log(file + " | " + content.trimEnd().split(/\r?\n/).length + " lines | " + headings +
    " headings | " + checked + " local links | " + mermaid + " Mermaid blocks");
}
console.log("Checked " + files.length + " Markdown files, including repository templates.");
