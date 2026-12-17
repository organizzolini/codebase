import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "./modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "./modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "./render-mermaid.service";

describe(RenderMermaidService, () => {
  let mermaidService: RenderMermaidService;

  beforeAll(async () => {
    ({ instance: mermaidService } = await buildTestingModule(
      RenderMermaidService,
      {
        providers: [
          RenderMermaidFlowchartService,
          RenderMermaidSectionsService,
        ],
      },
    ));
  });

  describe("renderGraphMarkdown", () => {
    const rendering = {
      diagram: "flowchart LR",
      language: "mermaid",
      warnings: [],
    } as const;

    it("wraps the diagram in a fence of its language, with no warnings after it when there are none", () => {
      expect(mermaidService.renderGraphMarkdown(rendering)).toBe(
        "```mermaid\nflowchart LR\n```\n",
      );
      expect(
        mermaidService.renderGraphMarkdown({ ...rendering, language: "text" }),
      ).toBe("```text\nflowchart LR\n```\n");
    });

    it("keeps warnings after the fence as blockquotes, flattening line breaks", () => {
      const markdown = mermaidService.renderGraphMarkdown({
        ...rendering,
        warnings: ["Node 6 names parent 99", "first line\r\nsecond line"],
      });

      expect(markdown).toBe(
        "```mermaid\nflowchart LR\n```\n\n> ⚠️ Node 6 names parent 99\n> ⚠️ first line second line\n",
      );
    });

    it("fences a diagram holding backticks with a fence one longer than the longest run", () => {
      const three = mermaidService.renderGraphMarkdown({
        ...rendering,
        diagram: 'flowchart LR\n    n0["run ``` here"]',
      });
      const four = mermaidService.renderGraphMarkdown({
        ...rendering,
        diagram: 'flowchart LR\n    n0["````"]',
      });

      expect(three.startsWith("````mermaid\n")).toBe(true);
      expect(three.split("\n")).not.toContain("```");
      expect(four.startsWith("`````mermaid\n")).toBe(true);
      expect(four.endsWith("\n`````\n")).toBe(true);
    });
  });

  describe("renderGraphPagesMarkdown", () => {
    const rendering = {
      diagram: "flowchart LR",
      language: "mermaid",
      warnings: [],
    } as const;

    it("writes a lone rendering with no heading", () => {
      expect(
        mermaidService.renderGraphPagesMarkdown([rendering], ["Page 3"]),
      ).toBe(mermaidService.renderGraphMarkdown(rendering));
    });

    it("puts each of several renderings under its heading, numbering one the headings omit", () => {
      expect(
        mermaidService.renderGraphPagesMarkdown(
          [rendering, rendering],
          ["Page 3"],
        ),
      ).toBe(
        `## Page 3\n\n${mermaidService.renderGraphMarkdown(rendering)}\n## Page 2\n\n${mermaidService.renderGraphMarkdown(rendering)}`,
      );
    });
  });
});
