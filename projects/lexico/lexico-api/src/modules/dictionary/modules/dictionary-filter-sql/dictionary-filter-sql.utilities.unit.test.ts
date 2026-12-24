import { describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";

import {
  inflectionValue,
  literalTier,
  similarTier,
} from "./dictionary-filter-sql.utilities";

import type { FilterWriter } from "./dictionary-filter-sql.types";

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

describe("dictionary filter SQL utilities", () => {
  describe(inflectionValue, () => {
    it("reads the column only for the types that have it", () => {
      expect(inflectionValue("degree", "adjective", "adverb")).toStrictEqual({
        join: "inflections",
        value:
          "coalesce(case when inflections.type in ('adjective', 'adverb') then inflections.degree end, '')",
      });
    });
  });

  describe(literalTier, () => {
    it.each([
      [ConditionOperator.IS, "a_", "="],
      [ConditionOperator.STARTS_WITH, String.raw`a\_%`, "like"],
      [ConditionOperator.CONTAINS, String.raw`%a\_%`, "like"],
    ])("binds %s as %s", (operator, pattern, comparison) => {
      const bound: (string | string[])[] = [];
      const sql = literalTier(bindingWriter(bound), "lemma", {
        isScored: false,
        operator,
        values: ["a_"],
      });

      expect(bound).toStrictEqual([[pattern]]);
      expect(sql).toContain(`lower(lexemes.lemma) ${comparison} any ($1)`);
    });
  });

  describe(similarTier, () => {
    it("bounds the length of a translation, which has no trigram index", () => {
      const sql = similarTier(bindingWriter([]), "translation", {
        edits: 1,
        term: "war",
      });

      expect(sql).toContain("length(regexp_replace(");
      expect(sql).not.toContain(" % ");
    });
  });
});
