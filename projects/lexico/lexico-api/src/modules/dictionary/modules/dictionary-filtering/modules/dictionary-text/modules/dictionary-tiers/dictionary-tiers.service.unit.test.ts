import { beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryTiersService } from "./dictionary-tiers.service";

import type { FilterWriter } from "../../dictionary-text.types";

/** A writer that keeps what it binds. */
function bindingWriter(bound: (string | string[])[]): FilterWriter {
  return {
    bind: (value) => {
      bound.push(value);

      return `$${String(bound.length)}`;
    },
    tables: {
      lexemes: "lexemes_table",
      translations: "translations_table",
      wordLexemes: "links_table",
      words: "words_table",
    },
  };
}

describe(DictionaryTiersService, () => {
  let service: DictionaryTiersService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DictionaryTiersService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryTiersService);

    expect(instance).toBeInstanceOf(DictionaryTiersService);
  });

  describe("literalTier", () => {
    it.each([
      [ConditionOperator.IS, "a_", "="],
      [ConditionOperator.STARTS_WITH, String.raw`a\_%`, "like"],
      [ConditionOperator.CONTAINS, String.raw`%a\_%`, "like"],
    ])("binds %s as %s", (operator, pattern, comparison) => {
      const bound: (string | string[])[] = [];
      const sql = service.literalTier(bindingWriter(bound), "lemma", {
        isScored: false,
        operator,
        values: ["a_"],
      });

      expect(bound).toStrictEqual([[pattern]]);
      expect(sql).toContain(`lower(lexemes.lemma) ${comparison} any ($1)`);
    });
  });

  describe("similarTier", () => {
    it("bounds the length of a translation, which has no trigram index", () => {
      const sql = service.similarTier(bindingWriter([]), "translation", {
        edits: 1,
        term: "war",
      });

      expect(sql).toContain("length(regexp_replace(");
      expect(sql).not.toContain(" % ");
    });
  });
});
