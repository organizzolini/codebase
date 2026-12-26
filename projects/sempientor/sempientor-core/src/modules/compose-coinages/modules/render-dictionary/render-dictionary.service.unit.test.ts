import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EscapeMarkdownService } from "./modules/escape-markdown/escape-markdown.service";
import { RenderDictionaryService } from "./render-dictionary.service";

import type { PartRow } from "../../compose-coinages.types";

const service = new RenderDictionaryService(
  createMock<DataSource>(),
  new EscapeMarkdownService(),
);

describe(RenderDictionaryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderDictionaryService, {
      mocks: [DataSource],
      providers: [EscapeMarkdownService],
    });

    expect(instance).toBeInstanceOf(RenderDictionaryService);
  });

  describe("render dictionary utilities", () => {
    describe("groupHeadwords", () => {
      const part = (coinageId: string, form: string): PartRow => ({
        coinageId,
        definition: null,
        form,
        glosses: [],
        kind: "root",
      });

      it("groups a word's coinages, ordering words and senses by bytes", () => {
        const headwords = service.groupHeadwords(
          [
            { definition: "b def", form: "beta", readingId: "1" },
            { definition: "z def", form: "alpha", readingId: "2" },
            { definition: "a def", form: "alpha", readingId: "3" },
            { definition: "Z def", form: "Alpha", readingId: "4" },
          ],
          [],
        );

        expect(
          headwords.map(({ form, senses }) => [
            form,
            senses.map(({ definition }) => definition),
          ]),
        ).toStrictEqual([
          ["Alpha", ["Z def"]],
          ["alpha", ["a def", "z def"]],
          ["beta", ["b def"]],
        ]);
      });

      it("orders words by UTF-8 bytes, astral characters after the basic plane", () => {
        const forms = service
          .groupHeadwords(
            ["\u{1F600}", "z", "\u00E9", "\uFF21"].map((form, index) => ({
              definition: "d",
              form,
              readingId: String(index),
            })),
            [],
          )
          .map(({ form }) => form);

        expect(forms).toStrictEqual(["z", "\u00E9", "\uFF21", "\u{1F600}"]);
      });

      it("counts definitions that differ only in whitespace once", () => {
        const headwords = service.groupHeadwords(
          [
            { definition: "Not  new.", form: "word", readingId: "1" },
            { definition: " Not\nnew. ", form: "word", readingId: "2" },
          ],
          [],
        );

        expect(headwords[0]?.senses).toHaveLength(1);
      });

      it("counts coinages equal in definition and derivation once, and unequal derivations apart", () => {
        const headwords = service.groupHeadwords(
          [
            { definition: "same", form: "word", readingId: "1" },
            { definition: "same", form: "word", readingId: "2" },
            { definition: "same", form: "word", readingId: "3" },
          ],
          [part("1", "x"), part("2", "x"), part("3", "y")],
        );

        expect(headwords).toHaveLength(1);
        expect(
          headwords[0]?.senses.map(({ parts }) => parts[0]?.form),
        ).toStrictEqual(["x", "y"]);
      });
    });

    describe("renderHeadword", () => {
      it("renders a word, a definition and each part with its description", () => {
        expect(
          service.renderHeadword({
            form: "unnew",
            senses: [
              {
                definition: "Not new.",
                parts: [
                  {
                    coinageId: "1",
                    definition: "not",
                    form: "un",
                    glosses: [],
                    kind: "prefix",
                  },
                  {
                    coinageId: "1",
                    definition: null,
                    form: "new",
                    glosses: ["recent.", "fresh. "],
                    kind: "root",
                  },
                  {
                    coinageId: "1",
                    definition: null,
                    form: "zed",
                    glosses: [],
                    kind: "root",
                  },
                ],
              },
            ],
          }),
        ).toStrictEqual([
          "## unnew",
          "",
          "Not new.",
          "",
          "Derivation:",
          "",
          "- un (prefix): not",
          "- new (root): recent; fresh",
          "- zed (root)",
          "",
        ]);
      });

      it("numbers several senses and omits the derivation of one with no parts", () => {
        expect(
          service.renderHeadword({
            form: "word",
            senses: [
              { definition: "One.", parts: [] },
              { definition: "Two.", parts: [] },
            ],
          }),
        ).toStrictEqual(["## word", "", "**1.** One.", "", "**2.** Two.", ""]);
      });
    });

    describe("renderDictionary", () => {
      it("points under the title at the license record", () => {
        expect(service.dictionaryText([], 0)).toContain(
          "\n\nContains text adapted from Wiktionary, licensed CC BY-SA 4.0; see [LICENSE.md](LICENSE.md).\n\n- Headwords: 0",
        );
      });

      it("says so when there are no coinages", () => {
        expect(service.dictionaryText([], 0)).toContain(
          "- Headwords: 0\n\nNo coinages have been recorded yet.\n",
        );
      });

      it("counts headwords, and coinages only when they differ", () => {
        const headwords = [
          { form: "alpha", senses: [{ definition: "One.", parts: [] }] },
          { form: "beta", senses: [{ definition: "Two.", parts: [] }] },
        ];

        expect(service.dictionaryText(headwords, 2)).toContain(
          "- Headwords: 2\n\n## alpha\n\nOne.\n\n## beta\n",
        );
        expect(service.dictionaryText(headwords, 3)).toContain(
          "- Headwords: 2\n- Coinages: 3\n",
        );
        expect(service.dictionaryText(headwords, 2).endsWith("Two.\n")).toBe(
          true,
        );
      });
    });
  });
});
