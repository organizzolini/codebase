import ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  ConfigurationPathRequiredError,
  TYPESCRIPT_KEYWORDS as typescriptKeywords,
} from "./coinagerie-interface.constants";

/** Every keyword the compiler's scanner recognizes, reserved or contextual. */
function scannerKeywords(): string[] {
  return [
    ...new Set(
      Object.values(ts.SyntaxKind).filter(
        (kind): kind is ts.SyntaxKind =>
          typeof kind === "number" &&
          kind >= ts.SyntaxKind.FirstKeyword &&
          kind <= ts.SyntaxKind.LastKeyword,
      ),
    ),
  ]
    .map((kind) => ts.tokenToString(kind))
    .filter((text): text is string => text !== undefined);
}

describe("coinagerie-interface constants", () => {
  describe(ConfigurationPathRequiredError, () => {
    it("names the surface that left the path out, and that nothing is searched", () => {
      const error = new ConfigurationPathRequiredError("--config");

      expect(error.name).toBe("ConfigurationPathRequiredError");
      expect(error.message).toBe(
        "--config is required: coinagerie never searches for or assumes a configuration file. Pass the path to a coinagerie configuration file, such as coinagerie.config.ts.",
      );
    });
  });

  describe("typescriptKeywords", () => {
    it("is a plain array of strings", () => {
      expect(Array.isArray(typescriptKeywords)).toBe(true);
      expect(typescriptKeywords.every((word) => typeof word === "string")).toBe(
        true,
      );
    });

    it.each([
      ["a reserved word", "class"],
      ["a strict-mode reserved word", "implements"],
      ["a contextual keyword", "readonly"],
      ["a type keyword", "unknown"],
      ["a word usable as a property name", "default"],
    ])("holds %s", (_case, word) => {
      expect(typescriptKeywords).toContain(word);
    });

    it("holds exactly the keywords the compiler's scanner knows", () => {
      expect(typescriptKeywords.toSorted()).toStrictEqual(
        scannerKeywords().toSorted(),
      );
    });

    it("holds each keyword once, lowercase, and sorted", () => {
      expect(typescriptKeywords).toStrictEqual(
        [...new Set(typescriptKeywords)].toSorted(),
      );
      expect(typescriptKeywords).toStrictEqual(
        typescriptKeywords.map((word) => word.toLowerCase()),
      );
    });
  });
});
