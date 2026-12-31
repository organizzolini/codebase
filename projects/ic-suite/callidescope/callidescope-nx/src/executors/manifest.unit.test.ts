import path from "node:path";

import { describe, expect, it } from "vitest";

import { describePluginManifest, loadFixture } from "@codebase/testing";

const EXECUTORS = ["breadth", "compare", "depth", "measure"];

describePluginManifest({
  executors: EXECUTORS,
  name: "@callidescope/nx",
  packageDirectory: path.resolve(import.meta.dirname, "../.."),
});

// Nothing searches for the workspace configuration, so Nx must refuse a
// target that does not name it before the executor ever runs.
describe("executor schemas", () => {
  it.each(EXECUTORS)("requires configuration in the %s schema", (executor) => {
    expect(
      JSON.parse(loadFixture(import.meta.url, `./${executor}/schema.json`)),
    ).toHaveProperty(
      "required",
      expect.arrayContaining(["configuration"]) as unknown,
    );
  });
});
