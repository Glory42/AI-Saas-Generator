import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const spec = JSON.parse(await readFile(new URL("../public/openapi.json", import.meta.url), "utf8"));

test("OpenAPI document is valid and covers the API", () => {
  assert.equal(spec.openapi, "3.0.0");
  assert.equal(spec.info.title, "AI SaaS Generator API");
  assert.ok(spec.servers.length > 0);
  assert.ok(spec.paths["/api/auth/login"]?.post);
  assert.ok(spec.paths["/api/images"]?.post);
  assert.ok(spec.paths["/api/admin/audit-logs"]?.get);

  for (const [path, operations] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(operations)) {
      assert.ok(operation.summary, `${method.toUpperCase()} ${path} should have a summary`);
      assert.ok(Object.keys(operation.responses ?? {}).length > 0, `${method} ${path} should document responses`);
    }
  }
});

test("every $ref points at a defined component schema", () => {
  const schemas = new Set(Object.keys(spec.components.schemas));
  const refs = new Set();
  const visit = (value) => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (key === "$ref" && typeof child === "string") refs.add(child);
      else visit(child);
    }
  };
  visit(spec);

  for (const ref of refs) {
    assert.match(ref, /^#\/components\/schemas\//, `unexpected external ref ${ref}`);
    const name = ref.replace("#/components/schemas/", "");
    assert.ok(schemas.has(name), `missing schema ${name}`);
  }
});
