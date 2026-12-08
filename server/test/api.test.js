import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

test("health endpoint reports the API is running", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.service, "Youth Connect API");
  assert.ok(["connected", "not_configured", "unavailable"].includes(body.database));
});

test("public opportunities endpoint returns a data array without a database", async () => {
  const response = await fetch(`${baseUrl}/api/v1/opportunities`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body.data));
});

test("private notification endpoint rejects unauthenticated requests", async () => {
  const response = await fetch(`${baseUrl}/api/v1/notifications/me`);
  assert.equal(response.status, 401);
});

test("private profile endpoint rejects unauthenticated requests", async () => {
  const response = await fetch(`${baseUrl}/api/v1/profile/me`);
  assert.equal(response.status, 401);
});

test("private recommendations endpoint rejects unauthenticated requests", async () => {\n  const response = await fetch(`${baseUrl}/api/v1/recommendations/me`);\n  assert.equal(response.status, 401);\n});\n\ntest("unknown API routes return a JSON 404", async () => {
  const response = await fetch(`${baseUrl}/api/v1/not-a-real-route`);
  const body = await response.json();
  assert.equal(response.status, 404);
  assert.equal(body.error, "Route not found");
});
