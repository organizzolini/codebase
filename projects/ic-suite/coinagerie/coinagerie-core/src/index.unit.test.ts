import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("coinagerie-core index", () => {
  it("exports the language and vocabulary modules, their services, and keyword lists", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "CssModule",
        "CssService",
        "cssKeywords",
        "HclModule",
        "HclService",
        "hclKeywords",
        "JsonModule",
        "JsonService",
        "jsonKeywords",
        "LanguagesModule",
        "LanguagesService",
        "PythonModule",
        "PythonService",
        "pythonKeywords",
        "ShellModule",
        "ShellService",
        "shellKeywords",
        "SqlModule",
        "SqlService",
        "sqlKeywords",
        "TomlModule",
        "TomlService",
        "tomlKeywords",
        "TypescriptModule",
        "TypescriptService",
        "typescriptKeywords",
        "YamlModule",
        "YamlService",
        "yamlKeywords",
        "DiscoveryModule",
        "DiscoveryService",
        "FoldingModule",
        "FoldingService",
        "VocabularyModule",
        "VocabularyService",
        "WordsModule",
        "WordsService",
      ].toSorted(),
    );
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
