import { describe, expect, it } from "vitest";

import { matchesSegments } from "./paths.utilities";

describe(matchesSegments, () => {
  it("lets * stand for part of one folder and ** for any number", () => {
    const matches = (directory: string, pattern: string): boolean => {
      return matchesSegments({
        directorySegments: directory.split("/"),
        patternSegments: pattern.split("/"),
      });
    };

    expect(matches("src/hooks/use-x", "src/hooks/use-*")).toBe(true);
    expect(matches("src/a/b/hooks", "src/**/hooks")).toBe(true);
    expect(matches("src/hooks/use-x/more", "src/hooks/use-*")).toBe(false);
    expect(matches("src-x/hooks", "src.x/hooks")).toBe(false);
  });
});
