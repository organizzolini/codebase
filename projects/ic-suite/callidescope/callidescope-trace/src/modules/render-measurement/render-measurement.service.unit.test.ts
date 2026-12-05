import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphModule } from "../graph/graph.module";
import { RenderSitesModule } from "../render-sites/render-sites.module";
import { RenderSitesService } from "../render-sites/render-sites.service";

import { RenderMeasurementTreeModule } from "./modules/render-measurement-tree/render-measurement-tree.module";
import { RenderMeasurementContextService } from "./render-measurement-context.service";
import { RenderMeasurementService } from "./render-measurement.service";

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../callables/callables.types";
import type {
  RenderFinding,
  RenderNode,
  RenderNodeKind,
  RenderTemplate,
  SourceLocation,
} from "@callidescope/core";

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

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderMeasurementService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(RenderMeasurementService);
  });

  it("measures callable collections through their collected render templates", async () => {
    const callable = createMock<DiscoveredCallable>();
    const callableWithoutTemplate = createMock<DiscoveredCallable>();
    const rootTemplate = template({
      componentId: "Root",
      roots: [
        node({
          kind: "component",
          line: 2,
          tagName: "Child",
          targetId: "Child",
        }),
      ],
    });
    const renderSitesService = createMock<RenderSitesService>();
    renderSitesService.collectTemplate.mockImplementation(
      ({ callable: candidate }) =>
        candidate === callable ? rootTemplate : undefined,
    );
    const built = await buildTestingModule(RenderMeasurementService, {
      imports: [GraphModule, RenderMeasurementTreeModule],
      providers: [
        RenderMeasurementContextService,
        { provide: RenderSitesService, useValue: renderSitesService },
      ],
    });
    const collection: CallableCollection = {
      byId: new Map([
        ["Root", callable],
        ["Unused", callableWithoutTemplate],
      ]),
      fileCount: 1,
      fileCountByProject: new Map([["example", 1]]),
    };

    const findings = built.instance.measureCollection({
      collection,
      groups: [
        { limits: { maximumComponentDepth: 0 }, roots: ["Root"] },
        { limits: { maximumComponentDepth: 2 }, roots: ["Root"] },
      ],
    });

    expect(findings).toStrictEqual([
      expect.objectContaining({
        limit: 0,
        metric: "component-depth",
        rootId: "Root",
        value: 2,
      }),
    ]);
  });

  it("measures the spec's Home, Layout, and Page example", () => {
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
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 2, maximumDomDepth: 1 },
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
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("counts a component and its DOM output in separate depth metrics", () => {
    const div = node({ kind: "dom-element", line: 1, tagName: "div" });
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 0, maximumDomDepth: 0 },
      roots: ["Card"],
      templates: new Map([
        ["Card", template({ componentId: "Card", roots: [div] })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [],
        isLowerBound: false,
        limit: 0,
        metric: "component-depth",
        rootId: "Card",
        value: 1,
      },
      {
        frames: [frame("dom-element", "div", 1)],
        isLowerBound: false,
        limit: 0,
        metric: "dom-depth",
        rootId: "Card",
        value: 1,
      },
    ]);
  });

  it("does not treat a DOM node target id as a rendered component", () => {
    const div = node({
      kind: "dom-element",
      line: 1,
      tagName: "div",
      targetId: "Unrelated",
    });
    const findings = service.measureRender({
      limits: { maximumDomDepth: 0 },
      roots: ["App"],
      templates: new Map([
        ["App", template({ componentId: "App", roots: [div] })],
        ["Unrelated", template({ componentId: "Unrelated" })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [frame("dom-element", "div", 1)],
        isLowerBound: false,
        limit: 0,
        metric: "dom-depth",
        rootId: "App",
        value: 1,
      },
    ]);
  });

  it("counts a context provider as a component", () => {
    const provider = node({
      kind: "component",
      line: 1,
      tagName: "Theme.Provider",
      targetId: "ThemeProvider",
    });
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 1 },
      roots: ["App"],
      templates: new Map([
        ["App", template({ componentId: "App", roots: [provider] })],
        ["ThemeProvider", template({ componentId: "ThemeProvider" })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [frame("component", "Theme.Provider", 1)],
        isLowerBound: false,
        limit: 1,
        metric: "component-depth",
        rootId: "App",
        value: 2,
      },
    ]);
  });

  it("places passed children at the component's children slot", () => {
    const section = node({ kind: "dom-element", line: 4, tagName: "section" });
    const main = node({ kind: "dom-element", line: 2, tagName: "main" });
    const wrapper = node({
      children: [main],
      kind: "dom-element",
      line: 5,
      tagName: "div",
    });
    const page = node({
      kind: "component",
      line: 3,
      tagName: "Page",
      targetId: "Page",
    });
    const layout = node({
      children: [page],
      kind: "component",
      line: 1,
      tagName: "Layout",
      targetId: "Layout",
    });
    const findings = service.measureRender({
      limits: { maximumDomDepth: 2 },
      roots: ["Home"],
      templates: new Map([
        ["Home", template({ componentId: "Home", roots: [layout] })],
        [
          "Layout",
          template({
            childrenSlot: main,
            componentId: "Layout",
            roots: [wrapper],
          }),
        ],
        ["Page", template({ componentId: "Page", roots: [section] })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [
          frame("component", "Layout", 1),
          frame("dom-element", "div", 5),
          frame("dom-element", "main", 2),
          frame("component", "Page", 3),
          frame("dom-element", "section", 4),
        ],
        isLowerBound: false,
        limit: 2,
        metric: "dom-depth",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("attaches children at the root and marks a missing slot lower-bound", () => {
    const page = node({
      kind: "component",
      line: 2,
      tagName: "Page",
      targetId: "Page",
    });
    const layout = node({
      children: [page],
      kind: "component",
      line: 1,
      tagName: "Layout",
      targetId: "Layout",
    });
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 2 },
      roots: ["Home"],
      templates: new Map([
        ["Home", template({ componentId: "Home", roots: [layout] })],
        ["Layout", template({ componentId: "Layout" })],
        ["Page", template({ componentId: "Page" })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [
          frame("component", "Layout", 1),
          frame("component", "Page", 2),
        ],
        isLowerBound: true,
        limit: 2,
        metric: "component-depth",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("falls back when the configured children slot is absent", () => {
    const root = node({ kind: "dom-element", line: 4, tagName: "main" });
    const missingSlot = node({
      kind: "dom-element",
      line: 5,
      tagName: "article",
    });
    const page = node({
      kind: "component",
      line: 2,
      tagName: "Page",
      targetId: "Page",
    });
    const layout = node({
      children: [page],
      kind: "component",
      line: 1,
      tagName: "Layout",
      targetId: "Layout",
    });
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 2 },
      roots: ["Home"],
      templates: new Map([
        ["Home", template({ componentId: "Home", roots: [layout] })],
        [
          "Layout",
          template({
            childrenSlot: missingSlot,
            componentId: "Layout",
            roots: [root],
          }),
        ],
        ["Page", template({ componentId: "Page" })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [
          frame("component", "Layout", 1),
          frame("component", "Page", 2),
        ],
        isLowerBound: true,
        limit: 2,
        metric: "component-depth",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("omits unset limits and metrics that are within their limits", () => {
    const div = node({ kind: "dom-element", line: 1, tagName: "div" });
    const findings = service.measureRender({
      limits: { maximumComponentDepth: 1, maximumDomDepth: 1 },
      roots: ["App"],
      templates: new Map([
        ["App", template({ componentId: "App", roots: [div] })],
      ]),
    });

    expect(findings).toStrictEqual([]);
  });
});
