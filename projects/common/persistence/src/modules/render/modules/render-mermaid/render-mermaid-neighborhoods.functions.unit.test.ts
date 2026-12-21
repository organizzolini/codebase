import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "./modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "./modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "./render-mermaid.service";

import type { GraphEdge, GraphModel, GraphNode } from "./render-mermaid.types";

const ROOT_CLASS =
  "    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px";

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

  describe("renderGraphMermaid", () => {
    describe("neighborhoods", () => {
      it("draws one neighborhood without a subgraph, keeping a shared label", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b"), [{ label: "x", source: "a", target: "b" }]),
        );

        expect(diagram).not.toContain("subgraph");
        expect(diagram).toContain('    n0["A"] -->|"x"| n1["B"]');
      });

      it("wraps each of two or more in a subgraph set in a row, classes after them", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "r1", label: "Root 1", marker: "root" },
              { id: "r2", label: "Root 2", marker: "root" },
              { id: "c1", label: "Child 1" },
              { id: "c2", label: "Child 2" },
            ],
            [
              { source: "r1", target: "c1" },
              { source: "r2", target: "c2" },
            ],
          ),
        );

        expect(diagram).toBe(
          [
            "flowchart LR",
            ROOT_CLASS,
            '    subgraph nb0["Root 1"]',
            "        direction LR",
            '        n0["Root 1"] --> n2["Child 1"]',
            "    end",
            '    subgraph nb1["Root 2"]',
            "        direction LR",
            '        n1["Root 2"] --> n3["Child 2"]',
            "    end",
            "    nb0 ~~~ nb1",
            "    class n0,n1 root",
          ].join("\n"),
        );
      });

      it("starts a new row of subgraphs after three", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b", "c", "d", "e")),
        );

        expect(diagram).toContain("    nb0 ~~~ nb1 ~~~ nb2\n    nb3 ~~~ nb4");
      });

      it("titles a neighborhood by the label all its edges share and draws them bare", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            letters("a", "b", "c", "d"),
            [
              { label: "UMa", source: "a", target: "b", weight: 2 },
              { label: "UMa", source: "b", target: "c" },
              { label: "Ori", source: "d", target: "d" },
            ],
            { directed: false },
          ),
        );

        expect(diagram).toContain('subgraph nb0["UMa"]');
        expect(diagram).toContain('n0["A"] ---|"2"| n1["B"] --- n2["C"]');
        expect(diagram).toContain('subgraph nb1["Ori"]');
        expect(diagram).not.toContain('"UMa"|');
      });

      it("titles a few distinct labels by all of them, keeping the labels on the edges", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            letters("a", "b", "c", "d"),
            [
              { label: "x", source: "a", target: "b" },
              { label: "y", source: "b", target: "c" },
              { label: "z", source: "d", target: "d" },
            ],
            { directed: false },
          ),
        );

        expect(diagram).toContain('subgraph nb0["x, y"]');
        expect(diagram).toContain('n0["A"] ---|"x"| n1["B"] ---|"y"| n2["C"]');
      });

      it("titles by the first root, else the first node, when labels are many or missing", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "a", label: "A" },
              { id: "b", label: "B", marker: "root" },
              { id: "c", label: "C" },
              { id: "d", label: "D" },
              { id: "e", label: "E" },
            ],
            [
              { label: "p", source: "a", target: "b" },
              { label: "q", source: "b", target: "a" },
              { label: "r", source: "a", target: "a" },
              { label: "s", source: "b", target: "b" },
              { source: "c", target: "d" },
            ],
          ),
        );

        expect(diagram).toContain('subgraph nb0["B"]');
        expect(diagram).toContain('subgraph nb1["C"]');
      });

      it("keeps a truncation node in its parent's neighborhood, ignoring its unlabelled edge in the title", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "a", label: "A", marker: "root" },
              { id: "b", label: "B" },
              { id: "more", label: "… 2 more", marker: "truncation" },
              { id: "alone", label: "Alone" },
            ],
            [
              { label: "UMa", source: "a", target: "b" },
              { source: "a", target: "more" },
            ],
          ),
        );

        expect(diagram).toContain(
          '    subgraph nb0["UMa"]\n        direction LR\n        n0["A"] --> n1["B"] & n2["… 2 more"]\n    end\n    subgraph nb1["Alone"]',
        );
      });

      it("groups by edges read as undirected and escapes a title like a label", () => {
        const { diagram } = mermaidService.renderGraphMermaid(
          graph(
            [
              { id: "a", label: 'Say "hi" #1' },
              { id: "b", label: "B" },
              { id: "c", label: "C" },
              { id: "z", label: "run ``` here" },
            ],
            [
              { source: "a", target: "b" },
              { source: "c", target: "b" },
            ],
          ),
        );

        expect(diagram).toContain('subgraph nb0["Say #quot;hi#quot; #35;1"]');
        expect(diagram).toContain('n0["Say #quot;hi#quot; #35;1"] --> n1["B"]');
        expect(diagram).toContain('subgraph nb1["run #96;#96;#96; here"]');
      });

      it("counts edges over the whole model for limit warnings", () => {
        const { edges, nodes } = hubAndLeaves(450);

        expect(
          mermaidService.renderGraphMermaid(
            graph([...nodes, { id: "alone", label: "Alone" }], edges),
          ).warnings,
        ).toStrictEqual([
          "Diagram has 450 edges, nearing Mermaid's 500-edge limit",
        ]);
      });
    });

    describe("sections", () => {
      it("packs neighborhoods into sections of at most forty nodes, numbering subgraphs from each section's first", () => {
        const { sections } = mermaidService.renderGraphMermaid(
          graph(
            Array.from({ length: 60 }, (_, index) => ({
              id: `n${index}`,
              label: `Node ${index}`,
            })),
          ),
          { sections: true },
        );

        expect(sections?.map(({ titles }) => titles.length)).toStrictEqual([
          40, 20,
        ]);
        expect(sections?.[0]?.diagram).toContain('subgraph nb0["Node 0"]');
        expect(sections?.[1]?.diagram).toContain('subgraph nb40["Node 40"]');
      });

      it("gives a neighborhood past the budget a section of its own, bare of subgraphs", () => {
        const hub = hubAndLeaves(45);
        const { sections } = mermaidService.renderGraphMermaid(
          graph([...hub.nodes, { id: "z", label: "Z" }], hub.edges),
          { sections: true },
        );

        expect(sections?.map(({ titles }) => titles)).toStrictEqual([
          ["Hub"],
          ["Z"],
        ]);
        expect(sections?.[0]?.diagram).not.toContain("subgraph");
      });

      it("draws a single neighborhood's section with no subgraph, and its labels", () => {
        const { sections } = mermaidService.renderGraphMermaid(
          graph(letters("a", "b"), [{ label: "x", source: "a", target: "b" }]),
          { sections: true },
        );

        expect(sections).toStrictEqual([
          {
            diagram: ["flowchart LR", '    n0["A"] -->|"x"| n1["B"]'].join(
              "\n",
            ),
            titles: ["x"],
          },
        ]);
      });

      it("warns about a section's own size, naming it", () => {
        const { edges, nodes } = hubAndLeaves(450);
        const { warnings } = mermaidService.renderGraphMermaid(
          graph([...nodes, { id: "alone", label: "Alone" }], edges),
          { sections: true },
        );

        expect(warnings).toStrictEqual([
          "Hub: Diagram has 450 edges, nearing Mermaid's 500-edge limit",
        ]);
      });

      it("leaves sections out unless asked", () => {
        expect(
          mermaidService.renderGraphMermaid(graph(letters("a"))).sections,
        ).toBeUndefined();
      });
    });
  });
});
