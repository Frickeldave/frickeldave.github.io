import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const workflowsUrl = new URL("../.github/workflows/", import.meta.url);
const workflowFiles = readdirSync(workflowsUrl).filter(
  (file) => file.endsWith(".yml") || file.endsWith(".yaml")
);
const sources = new Map(
  workflowFiles.map((file) => [
    file,
    readFileSync(new URL(file, workflowsUrl), "utf8"),
  ])
);

test("all workflows use GitHub-hosted ubuntu runners", () => {
  for (const [file, source] of sources) {
    assert.doesNotMatch(source, /self-hosted/i, file);
    const runners = [...source.matchAll(/^\s*runs-on:\s*(.+)$/gm)].map(
      (match) => match[1].trim()
    );
    assert.ok(runners.length > 0, file);
    for (const runner of runners) {
      assert.equal(runner, "ubuntu-latest", file);
    }
  }
});

test("legacy bootstrap automation is removed", () => {
  assert.equal(
    existsSync(
      new URL("../.github/workflows/fd-bootstrap.yml", import.meta.url)
    ),
    false
  );
  assert.equal(
    existsSync(new URL("../.github/workflows/fd-bootstrap/", import.meta.url)),
    false
  );
  assert.equal(
    existsSync(new URL("../scripts/bootstrap/", import.meta.url)),
    false
  );
});

test("e2e installs Playwright browser and system dependencies", () => {
  assert.match(
    sources.get("fd-ci.yml"),
    /npx playwright install --with-deps chromium/
  );
});
