import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(
  new URL("../.github/workflows/fd-deploy-prd.yml", import.meta.url),
  "utf8",
);

test("push deploys wait for the fd-ci run with the triggering SHA", () => {
  assert.match(source, /on:\n  push:\n    branches:\n      - main\n  workflow_dispatch:/);
  assert.match(source, /dry_run:\n/);
  assert.match(
    source,
    /if: \$\{\{ github\.event_name == 'workflow_dispatch' && !inputs\.dry_run \}\}/,
  );
  assert.match(source, /TARGET_SHA: \$\{\{ github\.sha \}\}/);
  assert.match(source, /--event push --commit "\$TARGET_SHA"/);
  assert.match(source, /--commit "\$TARGET_SHA" --created/);
  assert.match(source, /gh run watch "\$RUN_ID" --exit-status/);
});

test("deploy and release check out the triggering SHA", () => {
  const checkouts = source.match(/ref: \$\{\{ github\.sha \}\}/g) ?? [];
  assert.equal(checkouts.length, 3);
  assert.doesNotMatch(source, /ref: main/);
});
