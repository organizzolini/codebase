import { globSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const MOCKS = /\bvi\.(?:mock|doMock)\(/u;
// Only the documented hoisted block counts: one holding just the reset call.
const RESETS = /^vi\.hoisted\(\(\) => \{\s*vi\.resetModules\(\);\s*\}\);/mu;

describe("the unit tests' shared module registry", () => {
  it("is reset by every unit test file that mocks a module", () => {
    expect.hasAssertions();

    const mocking = globSync("{src,testing}/**/*.unit.test.*", { cwd: ROOT })
      .map((file) => ({
        file,
        source: readFileSync(path.join(ROOT, file), "utf8"),
      }))
      .filter(({ source }) => MOCKS.test(source));
    const missingReset = mocking
      .filter(({ source }) => !RESETS.test(source))
      .map(({ file }) => file);

    expect(mocking).not.toHaveLength(0);
    expect(
      missingReset,
      'Reset the registry in these files: see "Unit tests share a module registry" in AGENTS.md',
    ).toStrictEqual([]);
  });
});
