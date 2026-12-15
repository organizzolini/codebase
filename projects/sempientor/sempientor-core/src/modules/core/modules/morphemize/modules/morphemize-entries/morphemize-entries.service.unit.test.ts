import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MorphemizeEntriesService } from "./morphemize-entries.service";

import type { MorphemizeEntry } from "../../morphemize.types";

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

describe(MorphemizeEntriesService, () => {
  let service: MorphemizeEntriesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      MorphemizeEntriesService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeEntriesService);

    expect(instance).toBeInstanceOf(MorphemizeEntriesService);
  });

  describe("morphemize utilities", () => {
    describe("readDecompositions", () => {
      it("reads prefix, suffix and compound templates by their shape", () => {
        expect(
          service.readDecompositions(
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

      it("gives a compound's hyphenated pieces the kind their hyphens state", () => {
        expect(
          service.readDecompositions(
            entryOf([
              {
                args: { "1": "en", "2": "Anglo", "3": "-o-", "4": "-meter-" },
                name: "compound",
              },
            ]),
          ),
        ).toStrictEqual([
          [
            { form: "Anglo", kind: "root" },
            { form: "o", kind: "interfix" },
            { form: "meter", kind: "interfix" },
          ],
        ]);
      });

      it("gives an affix template's pieces the kind its hyphens state", () => {
        expect(
          service.readDecompositions(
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

      it("reads confix, infix and circumfix templates with the kinds they give", () => {
        expect(
          service.readDecompositions(
            entryOf([
              { args: { "1": "en", "2": "bio", "3": "graphy" }, name: "con" },
              {
                args: { "1": "en", "2": "neuro", "3": "gene", "4": "ic" },
                name: "confix",
              },
              {
                args: { "1": "en", "2": "fantastic", "3": "fucking" },
                name: "infix",
              },
              {
                args: { "1": "en", "2": "en-", "3": "light", "4": "-en" },
                name: "circumfix",
              },
            ]),
          ),
        ).toStrictEqual([
          [
            { form: "bio", kind: "prefix" },
            { form: "graphy", kind: "suffix" },
          ],
          [
            { form: "neuro", kind: "prefix" },
            { form: "gene", kind: "root" },
            { form: "ic", kind: "suffix" },
          ],
          [
            { form: "fantastic", kind: "root" },
            { form: "fucking", kind: "infix" },
          ],
          [
            { form: "en", kind: "circumfix" },
            { form: "light", kind: "root" },
            { form: "en", kind: "circumfix" },
          ],
        ]);
      });

      it("strips only the hyphens at the ends of a form", () => {
        expect(
          service.readDecompositions(
            entryOf([
              {
                args: { "1": "en", "2": "up-to-date", "3": "-ness" },
                name: "affix",
              },
            ]),
          ),
        ).toStrictEqual([
          [
            { form: "up-to-date", kind: "root" },
            { form: "ness", kind: "suffix" },
          ],
        ]);
      });

      it("keeps two genuine alternative readings of one word", () => {
        expect(
          service.readDecompositions(
            entryOf([
              { args: { "1": "en", "2": "un-", "3": "doable" }, name: "affix" },
              { args: { "1": "en", "2": "undo", "3": "-able" }, name: "affix" },
            ]),
          ),
        ).toHaveLength(2);
      });

      it("drops a nested analysis of a piece whatever its case", () => {
        expect(
          service.readDecompositions(
            entryOf([
              {
                args: { "1": "en", "2": "Sesquipedalian", "3": "-ism" },
                name: "affix",
              },
              {
                args: { "1": "en", "2": "sesqui-", "3": "pedalian" },
                name: "affix",
              },
            ]),
          ),
        ).toStrictEqual([
          [
            { form: "Sesquipedalian", kind: "root" },
            { form: "ism", kind: "suffix" },
          ],
        ]);
      });

      it("keeps a nested analysis whose spelling differs from its piece, a known limit", () => {
        expect(
          service.readDecompositions(
            entryOf([
              {
                args: { "1": "en", "2": "abolition", "3": "-ist" },
                name: "affix",
              },
              {
                args: { "1": "en", "2": "abolish", "3": "-ion" },
                name: "affix",
              },
            ]),
          ),
        ).toHaveLength(2);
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

        expect(service.readDecompositions(entryOf([ety, ety]))).toStrictEqual([
          [
            { form: "un", kind: "prefix" },
            { form: "doable", kind: "root" },
          ],
        ]);
      });

      it("ignores other languages, other templates and incomplete ones", () => {
        expect(
          service.readDecompositions(
            entryOf([
              { args: { "1": "la", "2": "in-", "3": "ire" }, name: "affix" },
              {
                args: { "1": "en", "2": "swing", "3": "hip-hop" },
                name: "blend",
              },
              { args: { "1": "en", "2": "enm", "3": "word" }, name: "inh" },
              { args: { "1": "en", "2": "lone" }, name: "affix" },
              { args: { "1": "en", "2": "", "3": "ness" }, name: "suffix" },
              {
                args: { "1": "en", "2": ":inh", "3": "enm:word" },
                name: "ety",
              },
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

    describe("parseMorphemizeLine", () => {
      it("tells blank, malformed, other-language and word lines apart", () => {
        expect(service.parseMorphemizeLine("  ")).toStrictEqual({
          kind: "blank",
        });
        expect(service.parseMorphemizeLine("{")).toStrictEqual({
          kind: "malformed",
        });
        expect(service.parseMorphemizeLine("{}")).toStrictEqual({
          kind: "malformed",
        });
        expect(
          service.parseMorphemizeLine(
            '{"lang_code":"fr","pos":"noun","word":"chat"}',
          ),
        ).toStrictEqual({ kind: "other-language" });
        expect(
          service.parseMorphemizeLine(
            '{"lang_code":"en","pos":"noun","word":"cat"}',
          ),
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
});
