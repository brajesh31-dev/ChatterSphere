const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");
const express = require("express");
const router = require("../routers/router");
const { validImage } = require("../controllers/ProfileSetup");

test("profile validation accepts only bounded, matching image bytes", () => {
  const png = { name: "fixture.png", mimetype: "image/png", data: Buffer.from("89504e470d0a1a0a", "hex") };
  assert.equal(validImage(png), true);
  assert.equal(validImage({ ...png, data: Buffer.alloc(0) }), false);
  assert.equal(validImage({ ...png, mimetype: "image/jpeg" }), false);
  assert.equal(validImage({ ...png, data: "not an image buffer" }), false);
  assert.equal(validImage({ ...png, truncated: true }), false);
});

test("the REST router limits repeated requests using only a loopback fixture", async (t) => {
  const app = express();
  app.use("/api/v1", router);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api/v1/getUserInfo";
  const first = await fetch(url);
  assert.equal(first.status, 401);
  assert.match(first.headers.get("ratelimit-policy") || "", /^120;/);
  await first.arrayBuffer();
  for (let i = 1; i < 120; i++) {
    const response = await fetch(url);
    assert.equal(response.status, 401);
    await response.arrayBuffer();
  }
  const limited = await fetch(url);
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("retry-after")) > 0);
  assert.equal((await limited.json()).success, false);
});
