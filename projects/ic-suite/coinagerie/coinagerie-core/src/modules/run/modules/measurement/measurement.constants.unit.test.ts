import { describe, expect, it } from "vitest";

import { projectOf, UnmeasuredProjectError } from "./measurement.constants";

describe("measurement.constants", () => {
  it.each([
    ["a/configuration/c.ts", "a"],
    ["configuration/c.ts", "."],
    ["a/other-configuration/c.ts", undefined],
    ["templates/{{name}}/configuration/c.ts", undefined],
  ])("reads the project of %s", (file, directory) => {
    expect(projectOf(file, "configuration/c.ts")).toBe(directory);
  });

  it("says what was thrown, error or not", () => {
    expect(new UnmeasuredProjectError("a", "stopped").message).toBe(
      "Could not measure a: stopped",
    );
  });
});
