import { describe, expect, it } from "vitest";

import * as core from "./index";
import {
  COINAGERIE_EMOJI,
  COINAGERIE_END_ANCHOR,
  COINAGERIE_HEADING,
  COINAGERIE_START_ANCHOR,
  ConfigurationFileNotFoundError,
  InvalidConfigurationError,
  MalformedGlossaryError,
} from "./index";

describe("coinagerie-interface index", () => {
  it("exports the expected constants, module, and errors", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "COINAGERIE_EMOJI",
        "COINAGERIE_END_ANCHOR",
        "COINAGERIE_HEADING",
        "COINAGERIE_START_ANCHOR",
        "CoinagerieInterfaceModule",
        "CoinagerieInterfaceService",
        "ConfigurationFileNotFoundError",
        "ConfigurationPathRequiredError",
        "InvalidConfigurationError",
        "MalformedGlossaryError",
        "cssKeywords",
        "hclKeywords",
        "jsonKeywords",
        "pythonKeywords",
        "shellKeywords",
        "sqlKeywords",
        "tomlKeywords",
        "typescriptKeywords",
        "yamlKeywords",
      ].toSorted(),
    );
  });

  it.each([
    [COINAGERIE_EMOJI, "🪙"],
    [COINAGERIE_START_ANCHOR, "<!-- coinagerie:start -->"],
    [COINAGERIE_END_ANCHOR, "<!-- coinagerie:end -->"],
    [COINAGERIE_HEADING, "## 🪙 Coinagerie"],
  ])("spells the constant %j exactly", (actual, expected) => {
    expect(actual).toBe(expected);
  });

  it("names the file a configuration was looked for in", () => {
    const error = new ConfigurationFileNotFoundError(
      "/repo/coinagerie.config.ts",
    );

    expect(error.name).toBe("ConfigurationFileNotFoundError");
    expect(error.message).toContain("/repo/coinagerie.config.ts");
  });

  it("names the configuration file and the reason it was refused", () => {
    const error = new InvalidConfigurationError(
      "/repo/coinagerie.config.ts",
      "include: expected array",
    );

    expect(error.name).toBe("InvalidConfigurationError");
    expect(error.message).toContain("/repo/coinagerie.config.ts");
    expect(error.message).toContain("include: expected array");
  });

  it("names the glossary file, the line, and why it could not be parsed", () => {
    const error = new MalformedGlossaryError({
      line: 7,
      path: "/repo/README.md",
      reason: "duplicate word",
    });

    expect(error.name).toBe("MalformedGlossaryError");
    expect(error.message).toContain("/repo/README.md:7");
    expect(error.message).toContain("duplicate word");
  });

  it("names only the file when the fault belongs to the whole file", () => {
    const error = new MalformedGlossaryError({
      path: "/repo/README.md",
      reason: "missing end anchor",
    });

    expect(error.message).toContain("/repo/README.md");
    expect(error.message).not.toContain("undefined");
  });

  describe("keyword lists", () => {
    const lists = {
      cssKeywords: [core.cssKeywords, "media", "inherit"],
      hclKeywords: [core.hclKeywords, "for", "endif"],
      jsonKeywords: [core.jsonKeywords, "null", "true"],
      pythonKeywords: [core.pythonKeywords, "lambda", "none"],
      shellKeywords: [core.shellKeywords, "esac", "export"],
      sqlKeywords: [core.sqlKeywords, "select", "where"],
      tomlKeywords: [core.tomlKeywords, "inf", "nan"],
      typescriptKeywords: [core.typescriptKeywords, "interface", "readonly"],
      yamlKeywords: [core.yamlKeywords, "false", "null"],
    } as const;

    it.each(Object.entries(lists))(
      "%s is a plain array of its language's words",
      (_name, [keywords, first, second]) => {
        expect(Array.isArray(keywords)).toBe(true);
        expect(keywords).toContain(first);
        expect(keywords).toContain(second);
      },
    );

    it.each(Object.entries(lists))(
      "%s holds unique lowercase words, sorted",
      (_name, [keywords]) => {
        expect(keywords.length).toBeGreaterThan(0);
        expect(new Set(keywords).size).toBe(keywords.length);
        expect(keywords.every((keyword) => /^[\p{Ll}]+$/u.test(keyword))).toBe(
          true,
        );
        expect([...keywords].toSorted()).toStrictEqual([...keywords]);
      },
    );

    it("keeps ordinary words out of every list", () => {
      const everyKeyword = new Set(
        Object.values(lists).flatMap(([list]) => list),
      );

      expect(everyKeyword.has("configuration")).toBe(false);
      expect(everyKeyword.has("glossary")).toBe(false);
    });
  });
});
