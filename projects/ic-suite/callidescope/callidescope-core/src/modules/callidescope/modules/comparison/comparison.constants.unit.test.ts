import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  readComparisonReport,
  readMaximumCharacters,
  refuseComparisonOutput,
} from "./comparison.constants";

describe("comparison constants", () => {
  describe(readMaximumCharacters, () => {
    it.each([
      [undefined, undefined],
      ["500", 500],
      [500, 500],
    ])("reads %j as %j", (value, expected) => {
      expect(readMaximumCharacters(value)).toBe(expected);
    });

    it.each(["many", "0", "1.5", "", 0])("refuses %j", (value) => {
      expect(() => readMaximumCharacters(value)).toThrow(
        `--maximum-characters takes a whole number above zero, not "${String(value)}".`,
      );
    });
  });

  describe(readComparisonReport, () => {
    it.each([
      ["report", "report\n"],
      ["", ""],
    ])("publishes %j as %j", (markdown, expected) => {
      expect(
        readComparisonReport({ markdown, maximumCharacters: undefined }),
      ).toBe(expected);
    });

    it("refuses a limit too small for any of it", () => {
      expect(() =>
        readComparisonReport({ markdown: undefined, maximumCharacters: 1 }),
      ).toThrow("--maximum-characters 1 is too small");
    });
  });

  describe(refuseComparisonOutput, () => {
    it.each([undefined, path.join(tmpdir(), "comparison.md")])(
      "allows %j",
      (output) => {
        expect(() => {
          refuseComparisonOutput(output);
        }).not.toThrow();
      },
    );

    it("refuses a folder that does not exist", () => {
      expect(() => {
        refuseComparisonOutput("/no-such-folder/comparison.md");
      }).toThrow(
        "--output is in a folder that does not exist: /no-such-folder",
      );
    });
  });
});
