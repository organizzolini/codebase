import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphModule } from "../graph/graph.module";
import { GraphDepthService } from "../graph/modules/measurement/graph-depth.service";
import { ComponentsService } from "../graph/modules/traversal/components.service";
import { RenderSitesModule } from "../render-sites/render-sites.module";

import { RenderMeasurementTreeModule } from "./modules/render-measurement-tree/render-measurement-tree.module";
import { RenderMeasurementContextService } from "./render-measurement-context.service";
import { RenderMeasurementService } from "./render-measurement.service";

import type { CondensedGraph, DepthMeasurement } from "../graph/graph.types";
import type {
  RenderFinding,
  RenderNode,
  RenderNodeKind,
  RenderTemplate,
  SourceLocation,
} from "@callidescope/core";

describe(RenderMeasurementContextService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderMeasurementContextService,
      {
        imports: [GraphModule],
      },
    );

    expect(instance).toBeInstanceOf(RenderMeasurementContextService);
  });

  const EMPTY_NODES: readonly RenderNode[] = [];

  function frame(
    kind: RenderNodeKind,
    tagName: string,
    line: number,
  ): RenderFinding["frames"][number] {
    return { kind, location: location(line), tagName };
  }

  function location(line: number): SourceLocation {
    return { column: 1, filePath: "src/example.tsx", line };
  }

  function node(args: {
    readonly children?: readonly RenderNode[];
    readonly kind: RenderNodeKind;
    readonly line: number;
    readonly tagName: string;
    readonly targetId?: string;
  }): RenderNode {
    return {
      children: args.children ?? EMPTY_NODES,
      kind: args.kind,
      location: location(args.line),
      tagName: args.tagName,
      targetId: args.targetId,
    };
  }

  function template(args: {
    readonly childrenSlot?: "root" | RenderNode;
    readonly componentId: string;
    readonly roots?: readonly RenderNode[];
  }): RenderTemplate {
    return {
      childrenSlot: args.childrenSlot,
      componentId: args.componentId,
      roots: args.roots ?? EMPTY_NODES,
    };
  }

  describe(RenderMeasurementService, () => {
    let service: RenderMeasurementService;
    const moduleOptions = {
      imports: [GraphModule, RenderMeasurementTreeModule, RenderSitesModule],
      providers: [RenderMeasurementContextService],
    };

    beforeAll(async () => {
      ({ instance: service } = await buildTestingModule(
        RenderMeasurementService,
        moduleOptions,
      ));
    });

    it("terminates recursive components and emits one finding for the root", () => {
      const recursive = node({
        kind: "component",
        line: 2,
        tagName: "Recursive",
        targetId: "Recursive",
      });
      const appChild = node({
        kind: "component",
        line: 1,
        tagName: "Recursive",
        targetId: "Recursive",
      });
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 1 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [appChild] })],
          [
            "Recursive",
            template({ componentId: "Recursive", roots: [recursive] }),
          ],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [frame("component", "Recursive", 1)],
          isLowerBound: false,
          limit: 1,
          metric: "component-depth",
          rootId: "App",
          value: 2,
        },
      ]);
    });

    it("counts a self-recursive root once", () => {
      const recursive = node({
        kind: "component",
        line: 2,
        tagName: "Recursive",
        targetId: "Recursive",
      });
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 0 },
        roots: ["Recursive"],
        templates: new Map([
          [
            "Recursive",
            template({ componentId: "Recursive", roots: [recursive] }),
          ],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [],
          isLowerBound: false,
          limit: 0,
          metric: "component-depth",
          rootId: "Recursive",
          value: 1,
        },
      ]);
    });

    it("counts every member of a recursive component group once", () => {
      const componentB = node({
        kind: "component",
        line: 3,
        tagName: "ComponentB",
        targetId: "ComponentB",
      });
      const componentA = node({
        kind: "component",
        line: 2,
        tagName: "ComponentA",
        targetId: "ComponentA",
      });
      const appChild = node({
        kind: "component",
        line: 1,
        tagName: "ComponentA",
        targetId: "ComponentA",
      });
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 2 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [appChild] })],
          [
            "ComponentA",
            template({ componentId: "ComponentA", roots: [componentB] }),
          ],
          [
            "ComponentB",
            template({ componentId: "ComponentB", roots: [componentA] }),
          ],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [
            frame("component", "ComponentA", 1),
            frame("component", "ComponentB", 3),
          ],
          isLowerBound: false,
          limit: 2,
          metric: "component-depth",
          rootId: "App",
          value: 3,
        },
      ]);
    });

    it("counts repeated component siblings by occurrence in both breadth metrics", () => {
      const cardOne = node({
        kind: "component",
        line: 3,
        tagName: "Card",
        targetId: "Card",
      });
      const cardTwo = node({
        kind: "component",
        line: 4,
        tagName: "Card",
        targetId: "Card",
      });
      const fragment = node({
        children: [cardOne, cardTwo],
        kind: "fragment",
        line: 2,
        tagName: "Fragment",
      });
      const layout = node({
        kind: "component",
        line: 1,
        tagName: "Layout",
        targetId: "Layout",
      });
      const div = node({
        children: [layout],
        kind: "dom-element",
        line: 1,
        tagName: "div",
      });
      const findings = service.measureRender({
        limits: { maximumComponentBreadth: 1, maximumDomBreadth: 1 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [div] })],
          [
            "Card",
            template({
              componentId: "Card",
              roots: [node({ kind: "dom-element", line: 5, tagName: "span" })],
            }),
          ],
          ["Layout", template({ componentId: "Layout", roots: [fragment] })],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [
            frame("dom-element", "div", 1),
            frame("component", "Layout", 1),
          ],
          isLowerBound: false,
          limit: 1,
          metric: "component-breadth",
          rootId: "App",
          value: 2,
        },
        {
          frames: [frame("dom-element", "div", 1)],
          isLowerBound: false,
          limit: 1,
          metric: "dom-breadth",
          rootId: "App",
          value: 2,
        },
      ]);
    });

    it("marks paths through vendored components as lower-bound", () => {
      const vendor = node({
        kind: "vendored-component",
        line: 1,
        tagName: "VendorWidget",
      });
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 1 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [vendor] })],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [frame("vendored-component", "VendorWidget", 1)],
          isLowerBound: true,
          limit: 1,
          metric: "component-depth",
          rootId: "App",
          value: 2,
        },
      ]);
    });

    it("measures an unresolved component as a lower-bound leaf", () => {
      const unresolved = node({
        kind: "component",
        line: 2,
        tagName: "Unresolved",
      });
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 0 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [unresolved] })],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [frame("component", "Unresolved", 2)],
          isLowerBound: true,
          limit: 0,
          metric: "component-depth",
          rootId: "App",
          value: 2,
        },
      ]);
    });

    it("preserves passed children when a referenced component has no template", () => {
      const span = node({ kind: "dom-element", line: 3, tagName: "span" });
      const missing = node({
        children: [span],
        kind: "component",
        line: 2,
        tagName: "Missing",
        targetId: "Missing",
      });
      const findings = service.measureRender({
        limits: { maximumDomDepth: 0 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [missing] })],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [
            frame("component", "Missing", 2),
            frame("dom-element", "span", 3),
          ],
          isLowerBound: true,
          limit: 0,
          metric: "dom-depth",
          rootId: "App",
          value: 1,
        },
      ]);
    });

    it("measures render depth if the graph depth map is incomplete", async () => {
      expect.hasAssertions();

      const built = await buildTestingModule(RenderMeasurementService, {
        imports: [RenderMeasurementTreeModule, RenderSitesModule],
        mocks: [ComponentsService, GraphDepthService],
        providers: [RenderMeasurementContextService],
      });
      const condensed: CondensedGraph = {
        componentIdByCallable: new Map([
          ["App", 0],
          ["Recursive", 1],
        ]),
        memberIdsByComponent: [["App"], ["Recursive"]],
        successorsByComponent: [new Set<number>(), new Set<number>()],
      };
      const self = node({
        kind: "component",
        line: 2,
        tagName: "Recursive",
        targetId: "Recursive",
      });
      const div = node({ kind: "dom-element", line: 3, tagName: "div" });
      const child = node({
        kind: "component",
        line: 1,
        tagName: "Recursive",
        targetId: "Recursive",
      });
      built.mock(ComponentsService).condense.mockReturnValue(condensed);
      built
        .mock(GraphDepthService)
        .measure.mockReturnValue({ byComponent: [] });

      const findings = built.instance.measureRender({
        limits: { maximumDomDepth: 0 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [child] })],
          [
            "Recursive",
            template({ componentId: "Recursive", roots: [self, div] }),
          ],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [
            frame("component", "Recursive", 1),
            frame("dom-element", "div", 3),
          ],
          isLowerBound: false,
          limit: 0,
          metric: "dom-depth",
          rootId: "App",
          value: 1,
        },
      ]);
    });

    it("handles a component missing from the condensed graph map", async () => {
      expect.hasAssertions();

      const built = await buildTestingModule(RenderMeasurementService, {
        imports: [RenderMeasurementTreeModule, RenderSitesModule],
        mocks: [ComponentsService, GraphDepthService],
        providers: [RenderMeasurementContextService],
      });
      const condensed: CondensedGraph = {
        componentIdByCallable: new Map([["App", 0]]),
        memberIdsByComponent: [["App"]],
        successorsByComponent: [new Set<number>()],
      };
      const depth: DepthMeasurement = {
        byComponent: [
          { deepestSuccessor: undefined, depth: 1, reachesUnresolved: false },
        ],
      };
      const missing = node({
        kind: "component",
        line: 1,
        tagName: "Missing",
        targetId: "Missing",
      });
      built.mock(ComponentsService).condense.mockReturnValue(condensed);
      built.mock(GraphDepthService).measure.mockReturnValue(depth);

      const findings = built.instance.measureRender({
        limits: { maximumComponentDepth: 1 },
        roots: ["App"],
        templates: new Map([
          ["App", template({ componentId: "App", roots: [missing] })],
        ]),
      });

      expect(findings).toStrictEqual([
        {
          frames: [frame("component", "Missing", 1)],
          isLowerBound: false,
          limit: 1,
          metric: "component-depth",
          rootId: "App",
          value: 2,
        },
      ]);
    });

    it("handles condensed members absent from the source graph", async () => {
      expect.hasAssertions();

      const built = await buildTestingModule(RenderMeasurementService, {
        imports: [RenderMeasurementTreeModule, RenderSitesModule],
        mocks: [ComponentsService, GraphDepthService],
        providers: [RenderMeasurementContextService],
      });
      const condensed: CondensedGraph = {
        componentIdByCallable: new Map(),
        memberIdsByComponent: [["Dangling"]],
        successorsByComponent: [new Set<number>()],
      };
      built.mock(ComponentsService).condense.mockReturnValue(condensed);
      built
        .mock(GraphDepthService)
        .measure.mockReturnValue({ byComponent: [] });

      expect(
        built.instance.measureRender({
          limits: {},
          roots: [],
          templates: new Map(),
        }),
      ).toStrictEqual([]);
    });

    it("skips configured roots that have no template", () => {
      const findings = service.measureRender({
        limits: { maximumComponentDepth: 0 },
        roots: ["Missing"],
        templates: new Map(),
      });

      expect(findings).toStrictEqual([]);
    });
  });
});
