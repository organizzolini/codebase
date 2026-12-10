import { describe, expect, it } from "vitest";

import {
  escapeMarkdown,
  renderDictionary,
  renderEntry,
} from "./render-dictionary.utilities";

describe("render dictionary utilities", () => {
  describe(escapeMarkdown, () => {
    it("puts the text on one line", () => {
      expect(escapeMarkdown("  one\n\n two\t three ")).toBe("one two three");
    });

    it.each([
      ["*bold* and _italic_", String.raw`\*bold\* and \_italic\_`],
      ["`code` [link](x) <b>", String.raw`\`code\` \[link\](x) \<b\>`],
      [String.raw`a | b ~ c & d \ e`, String.raw`a \| b \~ c \& d \\ e`],
    ])("escapes the characters of %j", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it.each([
      ["# heading", String.raw`\# heading`],
      ["## heading", String.raw`\## heading`],
      ["- item", String.raw`\- item`],
      ["+ item", String.raw`\+ item`],
      ["1. item", String.raw`1\. item`],
      ["12) item", String.raw`12\) item`],
    ])("keeps %j from opening a block", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it("leaves a mid-line marker and plain punctuation alone", () => {
      expect(escapeMarkdown("a - b, c. 2 d # e")).toBe("a - b, c. 2 d # e");
    });
  });

  describe(renderEntry, () => {
    it("renders a word, a definition and each part with its description", () => {
      expect(
        renderEntry({
          definition: "Not new.",
          form: "unnew",
          parts: [
            { definition: "not", form: "un", glosses: [], kind: "prefix" },
            {
              definition: null,
              form: "new",
              glosses: ["recent.", "fresh. "],
              kind: "root",
            },
            { definition: null, form: "zed", glosses: [], kind: "root" },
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

    it("omits the derivation of an entry with no parts", () => {
      expect(
        renderEntry({ definition: "A word.", form: "word", parts: [] }),
      ).toStrictEqual(["## word", "", "A word.", ""]);
    });
  });

  describe(renderDictionary, () => {
    it("says so when there are no coinages", () => {
      expect(renderDictionary([])).toContain(
        "- Entries: 0\n\nNo coinages have been recorded yet.\n",
      );
    });

    it("counts and lists the entries in the order given, ending in one newline", () => {
      const text = renderDictionary([
        { definition: "One.", form: "alpha", parts: [] },
        { definition: "Two.", form: "beta", parts: [] },
      ]);

      expect(text).toContain("- Entries: 2\n\n## alpha\n\nOne.\n\n## beta\n");
      expect(text.endsWith("Two.\n")).toBe(true);
    });
  });
});
