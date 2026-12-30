import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { ComponentChildrenService } from "../component-children/component-children.service";
import { ComponentGraphService } from "../component-graph/component-graph.service";

import { ComponentMeasurementService } from "./component-measurement.service";
import { ComponentTreeService } from "./modules/component-tree/component-tree.service";

import type {
  CondensedGraph,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { GraphDepthService } from "../../../graph-depth/graph-depth.service";
import type { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";
import type {
  ReactNodeKind,
  ReactResult,
  SourceLocation,
} from "@callidescope/interface";

const EMPTY_NODES: readonly ReactNode[] = [];

function frame(
  kind: ReactNodeKind,
  tagName: string,
  line: number,
): ReactResult["frames"][number] {
  return { kind, location: location(line), tagName };
}

function location(line: number): SourceLocation {
  return { column: 1, filePath: "src/example.tsx", line };
}

function node(args: {
  readonly children?: readonly ReactNode[];
  readonly kind: ReactNodeKind;
  readonly line: number;
  readonly tagName: string;
  readonly targetId?: string;
}): ReactNode {
  return {
    children: args.children ?? EMPTY_NODES,
    kind: args.kind,
    location: location(args.line),
    tagName: args.tagName,
    targetId: args.targetId,
  };
}

function template(args: {
  readonly childrenSlot?: "root" | ReactNode;
  readonly componentId: string;
  readonly roots?: readonly ReactNode[];
}): ReactTemplate {
  return {
    childrenSlot: args.childrenSlot,
    componentId: args.componentId,
    roots: args.roots ?? EMPTY_NODES,
  };
}

describe(ComponentMeasurementService, () => {
  let service: ComponentMeasurementService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ComponentMeasurementService,
      { imports: [...ANALYSIS_MODULES] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComponentMeasurementService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ComponentMeasurementService);
  });

  it("measures Home, Layout, and Page component depth while keeping intervening DOM frames", () => {
    const page = node({
      kind: "component",
      line: 3,
      tagName: "Page",
      targetId: "Page",
    });
    const div = node({
      children: [page],
      kind: "dom-element",
      line: 2,
      tagName: "div",
    });
    const layout = node({
      children: [div],
      kind: "component",
      line: 1,
      tagName: "Layout",
      targetId: "Layout",
    });
    const findings = service.measureComponents({
      limits: { maximumComponentDepth: 2 },
      projectName: "example",
      roots: ["Home"],
      templates: new Map([
        ["Home", template({ componentId: "Home", roots: [layout] })],
        ["Layout", template({ childrenSlot: "root", componentId: "Layout" })],
        ["Page", template({ componentId: "Page" })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [
          frame("component", "Layout", 1),
          frame("dom-element", "div", 2),
          frame("component", "Page", 3),
        ],
        isLowerBound: false,
        limit: 2,
        metric: "component-depth",
        projectName: "example",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("terminates self-recursive and mutually recursive components", () => {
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

    const findings = service.measureComponents({
      limits: { maximumComponentDepth: 2 },
      projectName: "example",
      roots: ["App", "MissingRoot"],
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
        projectName: "example",
        rootId: "App",
        value: 3,
      },
    ]);
  });

  it("counts repeated component siblings by occurrence", () => {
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

    const findings = service.measureComponents({
      limits: { maximumComponentBreadth: 1 },
      projectName: "example",
      roots: ["App"],
      templates: new Map([
        ["App", template({ componentId: "App", roots: [div] })],
        ["Card", template({ componentId: "Card" })],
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
        projectName: "example",
        rootId: "App",
        value: 2,
      },
    ]);
  });

  it("marks vendored, unresolved, missing-template, and missing-slot component paths lower-bound", () => {
    const vendor = node({
      kind: "vendored-component",
      line: 1,
      tagName: "VendorWidget",
    });
    const unresolved = node({
      kind: "component",
      line: 2,
      tagName: "Unresolved",
    });
    const missingChild = node({
      kind: "component",
      line: 4,
      tagName: "Leaf",
      targetId: "Leaf",
    });
    const missingTemplate = node({
      children: [missingChild],
      kind: "component",
      line: 3,
      tagName: "Missing",
      targetId: "Missing",
    });
    const missingSlot = node({
      children: [missingChild],
      kind: "component",
      line: 5,
      tagName: "Layout",
      targetId: "Layout",
    });

    const missingSlotNode = node({
      kind: "dom-element",
      line: 6,
      tagName: "article",
    });
    const absentSlot = node({
      children: [
        node({
          children: [missingChild, missingChild],
          kind: "fragment",
          line: 7,
          tagName: "<>",
        }),
      ],
      kind: "component",
      line: 8,
      tagName: "AbsentSlotLayout",
      targetId: "AbsentSlotLayout",
    });

    const findings = service.measureComponents({
      limits: { maximumComponentBreadth: 1, maximumComponentDepth: 1 },
      projectName: "example",
      roots: [
        "VendorApp",
        "UnresolvedApp",
        "MissingApp",
        "SlotApp",
        "AbsentSlotApp",
      ],
      templates: new Map([
        [
          "AbsentSlotApp",
          template({
            componentId: "AbsentSlotApp",
            roots: [absentSlot],
          }),
        ],
        [
          "AbsentSlotLayout",
          template({
            childrenSlot: missingSlotNode,
            componentId: "AbsentSlotLayout",
            roots: [node({ kind: "dom-element", line: 9, tagName: "main" })],
          }),
        ],
        ["Layout", template({ componentId: "Layout" })],
        ["Leaf", template({ componentId: "Leaf" })],
        [
          "MissingApp",
          template({ componentId: "MissingApp", roots: [missingTemplate] }),
        ],
        ["SlotApp", template({ componentId: "SlotApp", roots: [missingSlot] })],
        [
          "UnresolvedApp",
          template({ componentId: "UnresolvedApp", roots: [unresolved] }),
        ],
        ["VendorApp", template({ componentId: "VendorApp", roots: [vendor] })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [frame("vendored-component", "VendorWidget", 1)],
        isLowerBound: true,
        limit: 1,
        metric: "component-depth",
        projectName: "example",
        rootId: "VendorApp",
        value: 2,
      },
      {
        frames: [frame("component", "Unresolved", 2)],
        isLowerBound: true,
        limit: 1,
        metric: "component-depth",
        projectName: "example",
        rootId: "UnresolvedApp",
        value: 2,
      },
      {
        frames: [
          frame("component", "Missing", 3),
          frame("component", "Leaf", 4),
        ],
        isLowerBound: true,
        limit: 1,
        metric: "component-depth",
        projectName: "example",
        rootId: "MissingApp",
        value: 3,
      },
      {
        frames: [
          frame("component", "Layout", 5),
          frame("component", "Leaf", 4),
        ],
        isLowerBound: true,
        limit: 1,
        metric: "component-depth",
        projectName: "example",
        rootId: "SlotApp",
        value: 3,
      },
      {
        frames: [frame("component", "AbsentSlotLayout", 8)],
        isLowerBound: true,
        limit: 1,
        metric: "component-breadth",
        projectName: "example",
        rootId: "AbsentSlotApp",
        value: 2,
      },
      {
        frames: [
          frame("component", "AbsentSlotLayout", 8),
          frame("component", "Leaf", 4),
        ],
        isLowerBound: true,
        limit: 1,
        metric: "component-depth",
        projectName: "example",
        rootId: "AbsentSlotApp",
        value: 3,
      },
    ]);
  });

  it("handles a cyclic component when condensed depth table is empty", () => {
    const stronglyConnectedComponentsService =
      createMock<StronglyConnectedComponentsService>();
    const depthService = createMock<GraphDepthService>();
    const condensed: CondensedGraph<string | symbol> = {
      componentIdByNode: new Map([["Recursive", 0]]),
      memberIdsByComponent: [["Recursive"]],
      successorsByComponent: [new Set()],
    };
    stronglyConnectedComponentsService.condense.mockReturnValue(condensed);
    depthService.measure.mockReturnValue({ byComponent: [] });

    const subject = new ComponentMeasurementService(
      new ComponentGraphService(
        depthService,
        stronglyConnectedComponentsService,
      ),
      new ComponentTreeService(new ComponentChildrenService()),
    );
    const self = node({
      kind: "component",
      line: 1,
      tagName: "Recursive",
      targetId: "Recursive",
    });

    expect(
      subject.measureComponents({
        limits: { maximumComponentDepth: 0 },
        projectName: "example",
        roots: ["Recursive"],
        templates: new Map([
          ["Recursive", template({ componentId: "Recursive", roots: [self] })],
        ]),
      }),
    ).toStrictEqual([]);
  });
});
