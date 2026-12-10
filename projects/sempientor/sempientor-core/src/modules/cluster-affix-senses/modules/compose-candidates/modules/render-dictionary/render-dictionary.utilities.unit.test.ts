import { describe, expect, it } from "vitest";

import {
  escapeMarkdown,
  groupHeadwords,
  renderDictionary,
  renderHeadword,
} from "./render-dictionary.utilities";

import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";

describe("render dictionary utilities", () => {
  describe(escapeMarkdown, () => {
    it("puts the text on one line", () => {
      expect(escapeMarkdown("  one\n\n two\t three ")).toBe("one two three");
    });

    it.each([
      ["*bold* and _italic_", String.raw`\*bold\* and \_italic\_`],
      ["`code` [link](x) <b>", String.raw`\`code\` \[link\](x) \<b\>`],
      [String.raw`a | b ~ c & d \ e`, String.raw`a \| b \~ c \& d \\ e`],
      ["![x](y)", String.raw`!\[x\](y)`],
      ["http://example.com", String.raw`http:\//example.com`],
    ])("escapes the characters of %j", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it.each([
      ["# heading", String.raw`\# heading`],
      ["## heading", String.raw`\## heading`],
      ["- item", String.raw`\- item`],
      ["+ item", String.raw`\+ item`],
      ["> quoted", String.raw`\> quoted`],
      ["1. item", String.raw`1\. item`],
      ["12) item", String.raw`12\) item`],
    ])("keeps %j from opening a block", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it("leaves a mid-line marker and plain punctuation alone", () => {
      expect(escapeMarkdown("a - b, c. 2 d # e")).toBe("a - b, c. 2 d # e");
    });
  });

  describe(groupHeadwords, () => {
    const part = (candidateId: string, form: string): PartRow => ({
      candidateId,
      definition: null,
      form,
      glosses: [],
      kind: "root",
    });

    it("groups a word's coinages, ordering words and senses by bytes", () => {
      const headwords = groupHeadwords(
        [
          { candidateId: "1", definition: "b def", form: "beta" },
          { candidateId: "2", definition: "z def", form: "alpha" },
          { candidateId: "3", definition: "a def", form: "alpha" },
          { candidateId: "4", definition: "Z def", form: "Alpha" },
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
      const forms = groupHeadwords(
        ["\u{1F600}", "z", "\u00E9", "\uFF21"].map((form, index) => ({
          candidateId: String(index),
          definition: "d",
          form,
        })),
        [],
      ).map(({ form }) => form);

      expect(forms).toStrictEqual(["z", "\u00E9", "\uFF21", "\u{1F600}"]);
    });

    it("counts definitions that differ only in whitespace once", () => {
      const headwords = groupHeadwords(
        [
          { candidateId: "1", definition: "Not  new.", form: "word" },
          { candidateId: "2", definition: " Not\nnew. ", form: "word" },
        ],
        [],
      );

      expect(headwords[0]?.senses).toHaveLength(1);
    });

    it("counts coinages equal in definition and derivation once, and unequal derivations apart", () => {
      const headwords = groupHeadwords(
        [
          { candidateId: "1", definition: "same", form: "word" },
          { candidateId: "2", definition: "same", form: "word" },
          { candidateId: "3", definition: "same", form: "word" },
        ],
        [part("1", "x"), part("2", "x"), part("3", "y")],
      );

      expect(headwords).toHaveLength(1);
      expect(
        headwords[0]?.senses.map(({ parts }) => parts[0]?.form),
      ).toStrictEqual(["x", "y"]);
    });
  });

  describe(renderHeadword, () => {
    it("renders a word, a definition and each part with its description", () => {
      expect(
        renderHeadword({
          form: "unnew",
          senses: [
            {
              definition: "Not new.",
              parts: [
                {
                  candidateId: "1",
                  definition: "not",
                  form: "un",
                  glosses: [],
                  kind: "prefix",
                },
                {
                  candidateId: "1",
                  definition: null,
                  form: "new",
                  glosses: ["recent.", "fresh. "],
                  kind: "root",
                },
                {
                  candidateId: "1",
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
        renderHeadword({
          form: "word",
          senses: [
            { definition: "One.", parts: [] },
            { definition: "Two.", parts: [] },
          ],
        }),
      ).toStrictEqual(["## word", "", "**1.** One.", "", "**2.** Two.", ""]);
    });
  });

  describe(renderDictionary, () => {
    it("points under the title at the license record", () => {
      expect(renderDictionary([], 0)).toContain(
        "\n\nContains text adapted from Wiktionary, licensed CC BY-SA 4.0; see [LICENSE.md](LICENSE.md).\n\n- Headwords: 0",
      );
    });

    it("says so when there are no coinages", () => {
      expect(renderDictionary([], 0)).toContain(
        "- Headwords: 0\n\nNo coinages have been recorded yet.\n",
      );
    });

    it("counts headwords, and coinages only when they differ", () => {
      const headwords = [
        { form: "alpha", senses: [{ definition: "One.", parts: [] }] },
        { form: "beta", senses: [{ definition: "Two.", parts: [] }] },
      ];

      expect(renderDictionary(headwords, 2)).toContain(
        "- Headwords: 2\n\n## alpha\n\nOne.\n\n## beta\n",
      );
      expect(renderDictionary(headwords, 3)).toContain(
        "- Headwords: 2\n- Coinages: 3\n",
      );
      expect(renderDictionary(headwords, 2).endsWith("Two.\n")).toBe(true);
    });
  });
});
