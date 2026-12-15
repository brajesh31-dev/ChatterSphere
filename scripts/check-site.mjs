import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const canonical = "https://brajesh31-dev.github.io/ChatterSphere/";
const deployed = process.argv.includes("--deployed");
const expectedSha = process.env.EXPECTED_SHA;
if (deployed) {
  assert.match(expectedSha ?? "", /^[a-f0-9]{40}$/, "Set EXPECTED_SHA to the expected deployed commit.");
}
async function read(path) {
  if (!deployed) return readFile(new URL("../client/dist/" + path, import.meta.url));
  const response = await fetch(new URL(path, canonical), { signal: AbortSignal.timeout(15000), redirect: "error" });
  assert.ok(response.ok, path + " returned HTTP " + response.status);
  return Buffer.from(await response.arrayBuffer());
}

if (deployed) {
  const actual = (await read("revision.txt")).toString().trim();
  assert.equal(actual, expectedSha, "The live site is not serving the expected revision.");
}

const html = (await read("index.html")).toString();
const visible = html.match(/<main\b[^>]*>([\s\S]+)<\/main>/)?.[1];
assert.ok(visible);
assert.match(visible, /Maintained by Brajesh Kumar, also known online as Brajesh, brajesh31 and brajesh31-dev/);
for (const url of ["github.com/brajesh31-dev", "brajesh31.com"]) assert.ok(visible.includes("https://" + url));
assert.match(html, /<title>ChatterSphere[^<]+Brajesh Kumar<\/title>/);
assert.match(html, /name="description" content="ChatterSphere/);
assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
for (const field of ["title", "description", "type", "url", "image", "image:alt", "site_name"]) {
  assert.ok(html.includes('property="og:' + field + '"'), field);
}
for (const field of ["card", "title", "description", "image", "image:alt", "creator"]) {
  assert.ok(html.includes('name="twitter:' + field + '"'), field);
}
assert.ok(html.includes('content="' + canonical + 'social-preview.png"'));
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
for (const type of ["Person", "WebSite", "WebPage", "SoftwareApplication", "SoftwareSourceCode"]) {
  assert.ok(graph.some((entity) => entity["@type"] === type), type);
}
const person = graph.find((entity) => entity["@type"] === "Person");
assert.deepEqual(person.alternateName, ["Brajesh", "brajesh31", "brajesh31-dev"]);
assert.equal(person.sameAs.length, 4);
assert.equal(graph.find((entity) => entity["@type"] === "SoftwareApplication").maintainer["@id"], person["@id"]);
assert.ok((await read("sitemap.xml")).toString().includes("<loc>" + canonical + "</loc>"));
assert.ok((await read("robots.txt")).toString().includes("Sitemap: " + canonical + "sitemap.xml"));
assert.ok((await read("chattersphere.svg")).toString().includes("<svg"));
assert.match((await read("project.css")).toString(), /\.project-info/);
assert.equal((await read("social-preview.png")).subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
assert.doesNotMatch(html, /giggletalk|testresponse|vite \+ react|vite\.svg/i);
console.log("Validated project identity, crawl files, social assets and JSON-LD.");
