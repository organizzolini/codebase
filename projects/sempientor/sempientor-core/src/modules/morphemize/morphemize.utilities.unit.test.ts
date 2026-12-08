import { describe, expect, it } from "vitest";

import {
  parseMorphemizeLine,
  readDecompositions,
} from "./morphemize.utilities";

import type { MorphemizeEntry } from "./morphemize.types";

/** An English entry carrying `templates`. */
function entryOf(
  templates: { args: Record<string, string>; name: string }[],
): MorphemizeEntry {
  return {
    etymology_templates: templates,
    lang_code: "en",
    pos: "noun",
    word: "word",
  };
}

describe("morphemize utilities", () => {
  describe(readDecompositions, () => {
    it("reads prefix, suffix and compound templates by their shape", () => {
      expect(
        readDecompositions(
          entryOf([
            {
              args: { "1": "en", "2": "in", "3": "con", "4": "sequential" },
              name: "pre",
            },
            { args: { "1": "en", "2": "kind", "3": "ness" }, name: "suf" },
            { args: { "1": "en", "2": "sun", "3": "flower" }, name: "com" },
          ]),
        ),
      ).toStrictEqual([
        [
          { form: "in", kind: "prefix" },
          { form: "con", kind: "prefix" },
          { form: "sequential", kind: "root" },
        ],
        [
          { form: "kind", kind: "root" },
          { form: "ness", kind: "suffix" },
        ],
        [
          { form: "sun", kind: "root" },
          { form: "flower", kind: "root" },
        ],
      ]);
    });

    it("gives an affix template's pieces the kind its hyphens state", () => {
      expect(
        readDecompositions(
          entryOf([
            {
              args: {
                "1": "en",
                "2": "speed",
                "3": "-o-",
                "4": "meter",
                "5": "-ic",
                "6": "pre-",
              },
              name: "affix",
            },
          ]),
        ),
      ).toStrictEqual([
        [
          { form: "speed", kind: "root" },
          { form: "o", kind: "interfix" },
          { form: "meter", kind: "root" },
          { form: "ic", kind: "suffix" },
          { form: "pre", kind: "prefix" },
        ],
      ]);
    });

    it("reads the template an ety shorthand names and drops duplicates and qualifiers", () => {
      const ety = {
        args: {
          "1": "en",
          "2": ":af",
          "3": "un-<id:negative>",
          "4": "doable",
          tree: "1",
        },
        name: "ety",
      };

      expect(readDecompositions(entryOf([ety, ety]))).toStrictEqual([
        [
          { form: "un", kind: "prefix" },
          { form: "doable", kind: "root" },
        ],
      ]);
    });

    it("ignores other languages, other templates and incomplete ones", () => {
      expect(
        readDecompositions(
          entryOf([
            { args: { "1": "la", "2": "in-", "3": "ire" }, name: "affix" },
            {
              args: { "1": "en", "2": "swing", "3": "hip-hop" },
              name: "blend",
            },
            { args: { "1": "en", "2": "enm", "3": "word" }, name: "inh" },
            { args: { "1": "en", "2": "lone" }, name: "affix" },
            { args: { "1": "en", "2": "", "3": "ness" }, name: "suffix" },
            { args: { "1": "en", "2": ":inh", "3": "enm:word" }, name: "ety" },
            {
              args: { "1": "en", "2": "af", "3": "un-", "4": "do" },
              name: "ety",
            },
            { args: { "1": "en", "3": "un-", "4": "do" }, name: "ety" },
            { args: { "2": "un-", "3": "do" }, name: "affix" },
          ]),
        ),
      ).toStrictEqual([]);
    });
  });

  describe(parseMorphemizeLine, () => {
    it("tells blank, malformed, other-language and word lines apart", () => {
      expect(parseMorphemizeLine("  ")).toStrictEqual({ kind: "blank" });
      expect(parseMorphemizeLine("{")).toStrictEqual({ kind: "malformed" });
      expect(parseMorphemizeLine("{}")).toStrictEqual({ kind: "malformed" });
      expect(
        parseMorphemizeLine('{"lang_code":"fr","pos":"noun","word":"chat"}'),
      ).toStrictEqual({ kind: "other-language" });
      expect(
        parseMorphemizeLine('{"lang_code":"en","pos":"noun","word":"cat"}'),
      ).toStrictEqual({
        kind: "word",
        word: {
          decompositions: [],
          etymologyNumber: 0,
          language: "en",
          lemma: "cat",
          partOfSpeech: "noun",
        },
      });
    });
  });
});
