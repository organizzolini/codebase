import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "./modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "./modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "./render-mermaid.service";

import type { GraphEdge, GraphModel, GraphNode } from "./render-mermaid.types";

const ROOT_CLASS =
  "    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px";
const SHARED_CLASS =
  "    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px";
const TRUNCATION_CLASS =
  "    classDef truncation fill:#f5f5f5,stroke:#9e9e9e,stroke-dasharray:5 5";

/** A model with `nodes` and `edges`, directed unless told otherwise. */
function graph(
  nodes: readonly GraphNode[],
  edges: readonly GraphEdge[] = [],
  overrides: Partial<GraphModel> = {},
): GraphModel {
  return { directed: true, edges, nodes, warnings: [], ...overrides };
}

/** A hub node `hub` with `count` edges to leaves. */
function hubAndLeaves(count: number): GraphModel {
  const leaves = Array.from({ length: count }, (_, index) => ({
    id: `leaf-${index}`,
    label: `Leaf ${index}`,
  }));
  const edges = leaves.map((leaf) => ({ source: "hub", target: leaf.id }));
  return graph([{ id: "hub", label: "Hub" }, ...leaves], edges);
}

/** Plain nodes `a`, `b` and so on, labelled in capitals. */
function letters(...ids: string[]): GraphNode[] {
  return ids.map((id) => ({ id, label: id.toUpperCase() }));
}

describe(RenderMermaidService, () => {
  let mermaidService: RenderMermaidService;
  let flowchartService: RenderMermaidFlowchartService;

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
    ({ instance: flowchartService } = await buildTestingModule(
      RenderMermaidFlowchartService,
    ));
  });

  describe("renderGraphMermaid", () => {
    describe("a flowchart", () => {
      it("declares each node once and chains an edge to every target of its source", () => {
        const { diagram, language, warnings } =
          mermaidService.renderGraphMermaid(
            graph(
              [
                { id: "root", label: "Root", marker: "root" },
                { id: "a", label: "Child A" },
                { id: "b", label: "Child B" },
              ],
              [
                { source: "root", target: "a" },
                { source: "root", target: "b" },
              ],
            ),
          );

        expect(diagram).toBe(
          [
            "flowchart LR",
            ROOT_CLASS,
            '    n0["Root"] --> n1["Child A"] & n2["Child B"]',
            "    class n0 root",
          ].join("\n"),
        );
        expect(language).toBe("mermaid");
        expect(warnings).toStrictEqual([]);
      });

      it("classes a node with several parents as shared, naming every parent edge", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b", "c"), [
            { source: "a", target: "c" },
            { source: "b", target: "c" },
          ]),
        );

        expect(diagram).toBe(
          [
            "flowchart LR",
            SHARED_CLASS,
            '    n0["A"] --> n2["C"]',
            '    n1["B"] --> n2',
            "    class n2 shared",
          ].join("\n"),
        );
      });

      it("does not call a node shared for a repeated edge from one source", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b"), [
            { source: "a", target: "b" },
            { source: "a", target: "b" },
          ]),
        );

        expect(diagram).toBe(
          ["flowchart LR", '    n0["A"] --> n1["B"] & n1'].join("\n"),
        );
      });

      it("names a node the context does not know by its own id", () => {
        const diagram = flowchartService.drawFlowchart(
          [
            {
              edges: [{ source: "a", target: "b" }],
              hideLabels: false,
              nodes: letters("a", "b"),
              title: "A",
            },
          ],
          {
            directed: true,
            direction: "LR",
            nodes: new Map(),
            shared: new Set(),
          },
          0,
        );

        expect(diagram).toBe(["flowchart LR", "    a --> b"].join("\n"));
      });

      it("draws a cycle without calling either node shared", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b"), [
            { source: "a", target: "b" },
            { source: "b", target: "a" },
          ]),
        );

        expect(diagram).toBe(
          ["flowchart LR", '    n0["A"] --> n1["B"]', "    n1 --> n0"].join(
            "\n",
          ),
        );
      });

      it("keeps edges with different labels or weights on their own lines", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b", "c", "d"), [
            { label: "x", source: "a", target: "b" },
            { label: "x", source: "a", target: "c" },
            { source: "a", target: "d", weight: 3 },
          ]),
        );

        expect(diagram).toContain('    n0["A"] -->|"x"| n1["B"] & n2["C"]');
        expect(diagram).toContain('    n0 -->|"3"| n3["D"]');
      });

      it("chains undirected edges into trails with no arrowhead", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            letters("a", "b", "c", "d"),
            [
              { label: "x", source: "a", target: "b", weight: 2 },
              { source: "c", target: "b" },
              { source: "c", target: "d" },
            ],
            { directed: false },
          ),
        );

        expect(diagram).toBe(
          [
            "flowchart LR",
            '    n0["A"] ---|"x (2)"| n1["B"] --- n2["C"] --- n3["D"]',
          ].join("\n"),
        );
        expect(diagram).not.toContain("-->");
      });

      it("starts a new trail when no unused edge continues the last", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            letters("a", "b", "c", "d"),
            [
              { source: "a", target: "b" },
              { source: "c", target: "d" },
              { source: "d", target: "d" },
            ],
            { directed: false },
          ),
        );

        expect(diagram).toContain('    n0["A"] --- n1["B"]');
        expect(diagram).toContain('    n2["C"] --- n3["D"] --- n3');
      });

      it("declares a node that no edge touches", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph([{ id: "alone", label: "Alone" }]),
        );

        expect(diagram).toBe(["flowchart LR", '    n0["Alone"]'].join("\n"));
      });

      it("escapes quotes, hashes, angle brackets, pipes and line breaks in node labels", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph([{ id: "a", label: 'Say "hi" #1 <b>|x\ny' }]),
        );

        expect(diagram).toContain(
          '    n0["Say #quot;hi#quot; #35;1 #lt;b#gt;#124;x y"]',
        );
      });

      it("escapes edge labels and backticks the same way", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "a", label: "`x` #96;" },
              { id: "b", label: "B" },
            ],
            [{ label: 'a|"b"`', source: "a", target: "b" }],
          ),
        );

        expect(diagram).toContain('    n0["#96;x#96; #35;96;"] -->');
        expect(diagram).toContain('|"a#124;#quot;b#quot;#96;"|');
      });

      it("styles truncation nodes with their own class", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "a", label: "A", marker: "root" },
              { id: "more", label: "… 3 more", marker: "truncation" },
            ],
            [{ source: "a", target: "more" }],
          ),
        );

        expect(diagram).toBe(
          [
            "flowchart LR",
            ROOT_CLASS,
            TRUNCATION_CLASS,
            '    n0["A"] --> n1["… 3 more"]',
            "    class n0 root",
            "    class n1 truncation",
          ].join("\n"),
        );
      });

      it("draws a node's icon and note in italics beneath the label, escaped", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph([
            { icon: "moon", id: "a", label: "Moon", note: "The <Moon>" },
            { id: "b", label: "Sun", note: "Earth's star" },
          ]),
        );

        expect(diagram).toContain(
          'n0["Moon<br/><i>moon · The #lt;Moon#gt;</i>"]',
        );
        expect(diagram).toContain('n1["Sun<br/><i>Earth\'s star</i>"]');
      });

      it("starts with LR by default and accepts another direction", () => {
        const model = graph([{ id: "a", label: "A" }]);

        expect(mermaidService.renderGraphMermaid(model).diagram).toMatch(
          /^flowchart LR\n/,
        );
        expect(
          mermaidService.renderGraphMermaid(model, { direction: "TB" }).diagram,
        ).toMatch(/^flowchart TB\n/);
      });

      it("draws 150,000 leaves under one hub without overflowing the call stack", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          hubAndLeaves(150_000),
        );
        const [header, line] = diagram.split("\n");

        expect(header).toBe("flowchart LR");
        expect(line).toMatch(/^ {4}n0\["Hub"\] --> n1\["Leaf 0"\] & n2/);
        expect(line?.endsWith(' & n150000["Leaf 149999"]')).toBe(true);
      });

      it("rejects an edge whose endpoint is not a node", () => {
        expect(() =>
          mermaidService.renderGraphMermaid(
            graph(letters("a"), [{ source: "a", target: "missing" }]),
          ),
        ).toThrow('Edge target "missing" is not a node');
        expect(() =>
          mermaidService.renderGraphMermaid(
            graph(letters("a"), [{ source: "missing", target: "a" }]),
          ),
        ).toThrow('Edge source "missing" is not a node');
      });

      it("rejects two nodes sharing an id", () => {
        expect(() =>
          mermaidService.renderGraphMermaid(
            graph([
              { id: "a", label: "A" },
              { id: "a", label: "B" },
            ]),
          ),
        ).toThrow('Duplicate node id "a"');
      });
    });

    describe("warnings", () => {
      it("carries the model's own warnings ahead of limit warnings", () => {
        const { warnings } = mermaidService.renderGraphMermaid(
          graph(letters("a"), [], { warnings: ["Input was truncated"] }),
        );

        expect(warnings).toStrictEqual(["Input was truncated"]);
      });

      it("warns once 450 edges are reached, not before", () => {
        expect(
          mermaidService.renderGraphMermaid(hubAndLeaves(449)).warnings,
        ).toStrictEqual([]);
        expect(
          mermaidService.renderGraphMermaid(hubAndLeaves(450)).warnings,
        ).toStrictEqual([
          "Diagram has 450 edges, nearing Mermaid's 500-edge limit",
        ]);
        expect(
          mermaidService.renderGraphMermaid(hubAndLeaves(501)).warnings,
        ).toStrictEqual([
          "Diagram has 501 edges, over Mermaid's 500-edge limit",
        ]);
      });

      it("warns when the diagram text nears or passes the 50,000-character limit", () => {
        const warn = (size: number): readonly string[] =>
          mermaidService.renderGraphMermaid(
            graph([{ id: "a", label: "x".repeat(size) }]),
          ).warnings;

        expect(warn(1000)).toStrictEqual([]);
        expect(warn(46_000)).toStrictEqual([
          expect.stringContaining("nearing Mermaid's 50000-character limit"),
        ]);
        expect(warn(51_000)).toStrictEqual([
          expect.stringContaining("over Mermaid's 50000-character limit"),
        ]);
      });
    });
  });
});
