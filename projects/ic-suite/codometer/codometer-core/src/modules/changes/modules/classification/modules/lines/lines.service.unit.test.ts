import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LinesService } from "./lines.service";

describe(LinesService, () => {
  let service: LinesService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(LinesService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LinesService);

    expect(instance).toBeInstanceOf(LinesService);
  });

  it.each([
    ["half shared", ["one", "two"], ["one", "six"], true],
    ["less than half shared", ["one", "eleven"], ["one", "twelve"], false],
    ["short lines alone shared", ["}", "a long"], ["}", "another"], false],
    ["most of the larger one new", ["one"], ["one", "two", "six"], false],
    ["nothing to share", [], [], false],
  ])("says codes with %s are alike or not", (_, before, after, expected) => {
    expect(service.areAlike(before.join("\n"), after.join("\n"))).toBe(
      expected,
    );
  });

  it("says codes indented differently are alike, yet counts them as edits", () => {
    expect(service.areAlike("  one\n  two", "one\n    two")).toBe(true);
    expect(service.countDiffering("  one", "one")).toBe(2);
  });

  it.each([
    [
      "brackets alone in common",
      ["a = 1", "});", "});", "});"],
      ["b = 2", "});", "});", "});"],
    ],
    ["brackets alone in both", ["{", "}"], ["{", "}"]],
  ])("does not call codes with %s alike", (_, before, after) => {
    expect(service.areAlike(before.join("\n"), after.join("\n"))).toBe(false);
  });

  it("weighs no bracket line, so none dilutes what is shared", () => {
    expect(
      service.areAlike("a = 1\n});\n});\n});", "a = 1\n}]);\n}]);\n}]);"),
    ).toBe(true);
  });

  it.each([
    ["a line changed", ["a", "b"], ["a", "c"], 2],
    ["a line repeated", ["a"], ["a", "a"], 1],
    ["all of it new", [], ["a", "b"], 2],
    ["nothing changed", ["a"], ["a"], 0],
  ])("counts %s", (_, before, after, expected) => {
    expect(service.countDiffering(before.join("\n"), after.join("\n"))).toBe(
      expected,
    );
  });
});
