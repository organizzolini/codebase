import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EscapeMarkdownService } from "./escape-markdown.service";

describe(EscapeMarkdownService, () => {
  let service: EscapeMarkdownService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(EscapeMarkdownService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EscapeMarkdownService);

    expect(instance).toBeInstanceOf(EscapeMarkdownService);
  });

  describe("escapeMarkdown", () => {
    it("puts the text on one line", () => {
      expect(service.escapeMarkdown("  one\n\n two\t three ")).toBe(
        "one two three",
      );
    });

    it.each([
      ["*bold* and _italic_", String.raw`\*bold\* and \_italic\_`],
      ["`code` [link](x) <b>", String.raw`\`code\` \[link\](x) \<b\>`],
      [String.raw`a | b ~ c & d \ e`, String.raw`a \| b \~ c \& d \\ e`],
      ["![x](y)", String.raw`!\[x\](y)`],
      ["http://example.com", String.raw`http:\//example.com`],
    ])("escapes the characters of %j", (text, escaped) => {
      expect(service.escapeMarkdown(text)).toBe(escaped);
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
      expect(service.escapeMarkdown(text)).toBe(escaped);
    });

    it("leaves a mid-line marker and plain punctuation alone", () => {
      expect(service.escapeMarkdown("a - b, c. 2 d # e")).toBe(
        "a - b, c. 2 d # e",
      );
    });
  });
});
