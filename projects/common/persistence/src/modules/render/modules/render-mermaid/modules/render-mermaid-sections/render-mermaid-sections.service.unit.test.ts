import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidSectionsService } from "./render-mermaid-sections.service";

import type { GraphMermaidRendering } from "../../render-mermaid.types";

/** A mermaid rendering of `sections`, each titled by `titles`. */
function sectionedRendering(
  sections: readonly (readonly string[])[],
  warnings: readonly string[] = [],
): GraphMermaidRendering {
  return {
    diagram: "flowchart LR",
    language: "mermaid",
    sections: sections.map((titles) => ({
      diagram: `flowchart LR\n    %% ${titles.join(",")}`,
      titles,
    })),
    warnings,
  };
}

describe(RenderMermaidSectionsService, () => {
  let sectionsService: RenderMermaidSectionsService;

  beforeAll(async () => {
    ({ instance: sectionsService } = await buildTestingModule(
      RenderMermaidSectionsService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderMermaidSectionsService);

    expect(instance).toBeInstanceOf(RenderMermaidSectionsService);
  });

  describe("render-mermaid sections utilities", () => {
    describe("renderSectionsMarkdown", () => {
      it("opens with an index of links, then a heading and fenced diagram per section", () => {
        const markdown = sectionsService.renderSectionsMarkdown(
          [sectionedRendering([["Body", "Duration"], ["Sign"]])],
          [],
        );

        expect(markdown).toBe(
          [
            "[Body](#body-duration) · [Duration](#body-duration) · [Sign](#sign)",
            "",
            "## Body, Duration",
            "",
            "```mermaid",
            "flowchart LR",
            "    %% Body,Duration",
            "```",
            "",
            "## Sign",
            "",
            "```mermaid",
            "flowchart LR",
            "    %% Sign",
            "```",
            "",
          ].join("\n"),
        );
      });

      it("numbers repeated headings the way GitHub anchors them and escapes link text", () => {
        const markdown = sectionsService.renderSectionsMarkdown(
          [sectionedRendering([["Same"], ["Same"], ["a_b [x]"]])],
          [],
        );

        expect(markdown).toContain("[Same](#same) · [Same](#same-1)");
        expect(markdown).toContain(String.raw`[a\_b \[x\]](#a_b-x)`);
      });

      it("puts each page under a heading, with the page's sections one level down", () => {
        const markdown = sectionsService.renderSectionsMarkdown(
          [sectionedRendering([["A"], ["B"]]), sectionedRendering([["C"]])],
          ["Page 1 of 2", "Page 2 of 2"],
        );

        expect(markdown).toContain(
          "- [Page 1 of 2](#page-1-of-2): [A](#a) · [B](#b)\n- [Page 2 of 2](#page-2-of-2): [C](#page-2-of-2)\n",
        );
        expect(markdown).toContain("## Page 1 of 2\n\n### A\n");
        expect(markdown).toContain("## Page 2 of 2\n\n```mermaid");
        expect(markdown).not.toContain("### C");
      });

      it("treats a rendering with no sections as having none", () => {
        const markdown = sectionsService.renderSectionsMarkdown(
          [
            sectionedRendering([["A"], ["B"]]),
            { diagram: "x", language: "text", warnings: [] },
          ],
          [],
        );

        expect(markdown).toContain("- [Page 2](#page-2): \n");
      });

      it("numbers a page the headings omit and ends with the warnings as blockquotes", () => {
        const markdown = sectionsService.renderSectionsMarkdown(
          [
            sectionedRendering([["A"]], ["Too big"]),
            sectionedRendering([["B"]]),
          ],
          [],
        );

        expect(markdown).toContain("## Page 1\n");
        expect(markdown.endsWith("\n> ⚠️ Too big\n")).toBe(true);
      });
    });

    describe("sectionCount", () => {
      it("adds the sections of every rendering, none for one without", () => {
        expect(
          sectionsService.sectionCount([
            sectionedRendering([["A"], ["B"]]),
            { diagram: "", language: "text", warnings: [] },
          ]),
        ).toBe(2);
      });
    });

    describe("fencedBlock", () => {
      it("fences longer than any backtick run inside", () => {
        expect(sectionsService.fencedBlock("a ``` b", "text")).toBe(
          "````text\na ``` b\n````",
        );
      });
    });

    describe("markdownText", () => {
      it("flattens whitespace and backslashes Markdown's specials", () => {
        expect(sectionsService.markdownText("  a\n b *c* #d | <e> `f` ")).toBe(
          String.raw`a b \*c\* \#d \| \<e\> \`f\``,
        );
      });
    });

    describe("slugger", () => {
      it("lowercases, drops punctuation, dashes spaces and keeps letters from any script", () => {
        const slug = sectionsService.slugger();

        expect(slug("Boötes, Canes Venatici (2)")).toBe(
          "boötes-canes-venatici-2",
        );
        expect(slug("Boötes, Canes Venatici (2)")).toBe(
          "boötes-canes-venatici-2-1",
        );
      });
    });
  });
});
