import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildReactNode,
  buildReactTemplates,
  collectComponentTemplates,
} from "../../../../../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { ComponentTemplatesService } from "../../../component-templates/component-templates.service";
import { TagsService } from "../../../component-templates/modules/tags/tags.service";
import { ReactGraphService } from "../../react-graph.service";

import { ReactTreeService } from "./react-tree.service";

import type { ReactLimits, ReactNode } from "../../../../graph.types";
import type { ReactResult } from "@callidescope/interface";

/** The path of a finding, as the nodes it passes would report it. */
function framesOf(...nodes: readonly ReactNode[]): ReactResult["frames"] {
  return nodes.map(({ kind, location, tagName }) => ({
    kind,
    location,
    tagName,
  }));
}

describe(ReactTreeService, () => {
  let graphService: ReactGraphService;
  let templatesService: ComponentTemplatesService;

  beforeAll(async () => {
    ({ instance: graphService } = await buildTestingModule(ReactGraphService, {
      imports: [...ANALYSIS_MODULES],
    }));
    ({ instance: templatesService } = await buildTestingModule(
      ComponentTemplatesService,
      { imports: [...ANALYSIS_MODULES], providers: [TagsService] },
    ));
  });

  /** One tree's findings, each without the limit and project it was held to. */
  function measure(args: {
    limits: ReactLimits;
    roots: readonly string[];
    templates: ReturnType<typeof buildReactTemplates>;
    tree: "component" | "dom";
  }): Omit<ReactResult, "limit" | "projectName">[] {
    return graphService
      .measureReact({ ...args, projectName: "example" })
      .filter(({ metric }) => metric.startsWith(args.tree))
      .map(
        ({ limit: _limit, projectName: _projectName, ...finding }) => finding,
      );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReactTreeService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ReactTreeService);
  });

  it("measures component depth through a slot, keeping the DOM frames between", () => {
    const page = buildReactNode("component", "Page");
    const div = buildReactNode("dom-element", "div", [page]);
    const layout = buildReactNode("component", "Layout", [div]);

    expect(
      measure({
        limits: { maximumComponentDepth: 2 },
        roots: ["Home"],
        templates: buildReactTemplates({
          Home: { roots: [layout] },
          Layout: { slot: "root" },
          Page: {},
        }),
        tree: "component",
      }),
    ).toStrictEqual([
      {
        frames: framesOf(layout, div, page),
        isLowerBound: false,
        metric: "component-depth",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("terminates mutually recursive components, and skips a root with no template", () => {
    const first = buildReactNode("component", "First");
    const second = buildReactNode("component", "Second");

    expect(
      measure({
        limits: { maximumComponentDepth: 2 },
        roots: ["App", "Absent"],
        templates: buildReactTemplates({
          App: { roots: [first] },
          First: { roots: [second] },
          Second: { roots: [first] },
        }),
        tree: "component",
      }),
    ).toStrictEqual([
      {
        frames: framesOf(first, second),
        isLowerBound: false,
        metric: "component-depth",
        rootId: "App",
        value: 3,
      },
    ]);
  });

  it("gives a recursive component with no measured depth a depth of zero", async () => {
    const { instance } = await buildTestingModule(ReactTreeService, {
      imports: [...ANALYSIS_MODULES],
    });
    const summary = instance.measureComponent({
      children: [],
      componentId: "Recursive",
      context: {
        componentDepthByCallable: new Map(),
        componentIdByCallable: new Map([["Recursive", 0]]),
        cyclicCallableIds: new Set(["Recursive"]),
        memo: new Map(),
        templates: buildReactTemplates({
          Recursive: { roots: [buildReactNode("component", "Recursive")] },
        }),
      },
      state: { visitedByComponent: new Map() },
    });

    expect(summary.component.depth.value).toBe(0);
  });

  it("counts repeated siblings by occurrence, and components as transparent to the DOM", () => {
    const card = buildReactNode("component", "Card");
    const layout = buildReactNode("component", "Layout");
    const div = buildReactNode("dom-element", "div", [layout]);
    const templates = buildReactTemplates({
      App: { roots: [div] },
      Card: { roots: [buildReactNode("dom-element", "span")] },
      Layout: { roots: [buildReactNode("fragment", "<>", [card, card])] },
    });
    const limits = { maximumComponentBreadth: 1, maximumDomBreadth: 1 };

    expect(
      measure({ limits, roots: ["App"], templates, tree: "component" }),
    ).toStrictEqual([
      {
        frames: framesOf(div, layout),
        isLowerBound: false,
        metric: "component-breadth",
        rootId: "App",
        value: 2,
      },
    ]);
    expect(
      measure({ limits, roots: ["App"], templates, tree: "dom" }),
    ).toStrictEqual([
      {
        frames: framesOf(div),
        isLowerBound: false,
        metric: "dom-breadth",
        rootId: "App",
        value: 2,
      },
    ]);
  });

  it("marks vendored, unresolved, missing-template, and missing-slot component paths lower-bound", () => {
    const vendor = buildReactNode("vendored-component", "VendorWidget");
    const unresolved = {
      ...buildReactNode("component", "Unresolved"),
      targetId: undefined,
    };
    const leaf = buildReactNode("component", "Leaf");
    const missing = buildReactNode("component", "Missing", [leaf]);
    const layout = buildReactNode("component", "Layout", [leaf]);
    const absentSlot = buildReactNode("component", "AbsentSlotLayout", [
      buildReactNode("fragment", "<>", [leaf, leaf]),
    ]);
    const depth = { isLowerBound: true, metric: "component-depth" };

    expect(
      measure({
        limits: { maximumComponentBreadth: 1, maximumComponentDepth: 1 },
        roots: ["VendorApp", "UnresolvedApp", "MissingApp", "SlotApp", "App"],
        templates: buildReactTemplates({
          AbsentSlotLayout: {
            roots: [buildReactNode("dom-element", "main")],
            slot: buildReactNode("dom-element", "article"),
          },
          App: { roots: [absentSlot] },
          Layout: {},
          Leaf: {},
          MissingApp: { roots: [missing] },
          SlotApp: { roots: [layout] },
          UnresolvedApp: { roots: [unresolved] },
          VendorApp: { roots: [vendor] },
        }),
        tree: "component",
      }),
    ).toStrictEqual([
      { ...depth, frames: framesOf(vendor), rootId: "VendorApp", value: 2 },
      {
        ...depth,
        frames: framesOf(unresolved),
        rootId: "UnresolvedApp",
        value: 2,
      },
      {
        ...depth,
        frames: framesOf(missing, leaf),
        rootId: "MissingApp",
        value: 3,
      },
      { ...depth, frames: framesOf(layout, leaf), rootId: "SlotApp", value: 3 },
      {
        frames: framesOf(absentSlot),
        isLowerBound: true,
        metric: "component-breadth",
        rootId: "App",
        value: 2,
      },
      { ...depth, frames: framesOf(absentSlot, leaf), rootId: "App", value: 3 },
    ]);
  });

  it("places passed children at the component's children slot", () => {
    const section = buildReactNode("dom-element", "section");
    const main = buildReactNode("dom-element", "main");
    const wrapper = buildReactNode("dom-element", "div", [main]);
    const page = buildReactNode("component", "Page");
    const layout = buildReactNode("component", "Layout", [page]);

    expect(
      measure({
        limits: { maximumDomDepth: 2 },
        roots: ["Home"],
        templates: buildReactTemplates({
          Home: { roots: [layout] },
          Layout: { roots: [wrapper], slot: main },
          Page: { roots: [section] },
        }),
        tree: "dom",
      }),
    ).toStrictEqual([
      {
        frames: framesOf(layout, wrapper, main, page, section),
        isLowerBound: false,
        metric: "dom-depth",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("reports opaque vendor paths below a DOM limit and beside deeper siblings", () => {
    const vendor = buildReactNode("vendored-component", "VendorWidget");
    const wrapper = buildReactNode("dom-element", "section", [vendor]);
    const deeper = buildReactNode("dom-element", "main", [
      buildReactNode("dom-element", "span"),
    ]);

    expect(
      measure({
        limits: { maximumDomDepth: 10 },
        roots: ["App"],
        templates: buildReactTemplates({ App: { roots: [deeper, wrapper] } }),
        tree: "dom",
      }),
    ).toStrictEqual([
      {
        frames: framesOf(wrapper, vendor),
        isLowerBound: true,
        isUnresolved: true,
        metric: "dom-depth",
        rootId: "App",
        value: 1,
      },
    ]);
  });

  it("terminates recursive DOM output and marks missing templates or slots lower-bound", () => {
    const recursive = buildReactNode("component", "Recursive");
    const div = buildReactNode("dom-element", "div");
    const span = buildReactNode("dom-element", "span");
    const missing = buildReactNode("component", "Missing", [span]);
    const fallback = buildReactNode("dom-element", "section", [span, span]);
    const layout = buildReactNode("component", "Layout", [fallback]);
    const depth = { metric: "dom-depth", value: 1 };

    expect(
      measure({
        limits: { maximumDomBreadth: 1, maximumDomDepth: 0 },
        roots: ["RecursiveApp", "MissingApp", "SlotApp"],
        templates: buildReactTemplates({
          Layout: {
            roots: [div],
            slot: buildReactNode("dom-element", "article"),
          },
          MissingApp: { roots: [missing] },
          Recursive: { roots: [recursive, div] },
          RecursiveApp: { roots: [recursive] },
          SlotApp: { roots: [layout] },
        }),
        tree: "dom",
      }),
    ).toStrictEqual([
      {
        ...depth,
        frames: framesOf(recursive, div),
        isLowerBound: false,
        rootId: "RecursiveApp",
      },
      {
        ...depth,
        frames: framesOf(missing, span),
        isLowerBound: true,
        rootId: "MissingApp",
      },
      {
        frames: framesOf(layout, fallback),
        isLowerBound: true,
        metric: "dom-breadth",
        rootId: "SlotApp",
        value: 2,
      },
      {
        ...depth,
        frames: framesOf(layout, fallback, span),
        isLowerBound: true,
        rootId: "SlotApp",
        value: 2,
      },
    ]);
  });

  it("counts multiple root DOM siblings toward DOM breadth", () => {
    expect(
      measure({
        limits: { maximumDomBreadth: 2 },
        roots: ["App"],
        templates: buildReactTemplates({
          App: {
            roots: ["header", "main", "footer"].map((tagName) =>
              buildReactNode("dom-element", tagName),
            ),
          },
        }),
        tree: "dom",
      }),
    ).toStrictEqual([
      expect.objectContaining({ metric: "dom-breadth", value: 3 }),
    ]);
  });

  it.each([
    ["conditional", "true ? <A /> : <B />", 1, 2],
    ["logical", "<main>{<A /> || <B />}</main>", 1, 3],
    ["conditional with sibling", "<><Shared />{true ? <A /> : <B />}</>", 2, 2],
  ])(
    "measures %s alternatives without summing mutually exclusive branches",
    (_name, expression, componentBreadth, domDepth) => {
      const { rootId, templates } = collectComponentTemplates({
        displayName: "App",
        service: templatesService,
        source: `
          function A() { return <div />; }
          function B() { return <section><span /></section>; }
          function Shared() { return <aside />; }
          function App() { return ${expression}; }
        `,
      });

      expect(
        graphService
          .measureReact({
            limits: {
              maximumComponentBreadth: componentBreadth - 1,
              maximumDomBreadth: 2,
              maximumDomDepth: domDepth - 1,
            },
            projectName: "example",
            roots: [rootId],
            templates,
          })
          .map(({ metric, value }) => [metric, value]),
      ).toStrictEqual([
        ["component-breadth", componentBreadth],
        ["dom-depth", domDepth],
      ]);
    },
  );

  it("keeps fragments out of measured paths", () => {
    const { rootId, templates } = collectComponentTemplates({
      displayName: "App",
      service: templatesService,
      source: `
        function Child() { return <i />; }
        function App() { return <><Child /></>; }
      `,
    });

    expect(
      graphService
        .measureReact({
          limits: { maximumComponentDepth: 0, maximumDomDepth: 0 },
          projectName: "example",
          roots: [rootId],
          templates,
        })
        .map(({ frames }) => frames.map(({ tagName }) => tagName)),
    ).toStrictEqual([["Child"], ["Child", "i"]]);
  });
});
