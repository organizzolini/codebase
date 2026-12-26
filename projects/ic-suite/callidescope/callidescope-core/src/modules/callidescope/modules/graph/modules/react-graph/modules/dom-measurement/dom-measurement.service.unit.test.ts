import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";

import { DomMeasurementService } from "./dom-measurement.service";

import type { ReactNode, ReactTemplate } from "../../../../graph.types";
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

describe(DomMeasurementService, () => {
  let service: DomMeasurementService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DomMeasurementService, {
      imports: [...ANALYSIS_MODULES],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DomMeasurementService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(DomMeasurementService);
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

    const findings = service.measureDom({
      limits: { maximumDomDepth: 2 },
      projectName: "example",
      roots: ["Home", "MissingRoot"],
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
        projectName: "example",
        rootId: "Home",
        value: 3,
      },
    ]);
  });

  it("counts transparent component children toward enclosing DOM breadth", () => {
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

    const findings = service.measureDom({
      limits: { maximumDomBreadth: 1 },
      projectName: "example",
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
        frames: [frame("dom-element", "div", 1)],
        isLowerBound: false,
        limit: 1,
        metric: "dom-breadth",
        projectName: "example",
        rootId: "App",
        value: 2,
      },
    ]);
  });

  it("reports opaque vendor paths even below a DOM limit and alongside deeper DOM siblings", () => {
    const vendor = node({
      kind: "vendored-component",
      line: 2,
      tagName: "VendorWidget",
    });
    const wrapper = node({
      children: [vendor],
      kind: "dom-element",
      line: 1,
      tagName: "section",
    });
    const deeper = node({
      children: [node({ kind: "dom-element", line: 4, tagName: "span" })],
      kind: "dom-element",
      line: 3,
      tagName: "main",
    });

    const findings = service.measureDom({
      limits: { maximumDomDepth: 10 },
      projectName: "example",
      roots: ["App"],
      templates: new Map([
        ["App", template({ componentId: "App", roots: [deeper, wrapper] })],
      ]),
    });

    expect(findings).toStrictEqual([
      {
        frames: [
          frame("dom-element", "section", 1),
          frame("vendored-component", "VendorWidget", 2),
        ],
        isLowerBound: true,
        isUnresolved: true,
        limit: 10,
        metric: "dom-depth",
        projectName: "example",
        rootId: "App",
        value: 1,
      },
    ]);
  });

  it("terminates recursive components and marks missing templates or slots lower-bound", () => {
    const self = node({
      kind: "component",
      line: 2,
      tagName: "Recursive",
      targetId: "Recursive",
    });
    const div = node({ kind: "dom-element", line: 3, tagName: "div" });
    const recursiveChild = node({
      kind: "component",
      line: 1,
      tagName: "Recursive",
      targetId: "Recursive",
    });
    const span = node({ kind: "dom-element", line: 5, tagName: "span" });
    const missing = node({
      children: [span],
      kind: "component",
      line: 4,
      tagName: "Missing",
      targetId: "Missing",
    });
    const missingSlotTarget = node({
      kind: "dom-element",
      line: 7,
      tagName: "article",
    });
    const deeperFallback = node({
      children: [span, span],
      kind: "dom-element",
      line: 8,
      tagName: "section",
    });
    const layout = node({
      children: [deeperFallback],
      kind: "component",
      line: 6,
      tagName: "Layout",
      targetId: "Layout",
    });

    const findings = service.measureDom({
      limits: { maximumDomBreadth: 1, maximumDomDepth: 0 },
      projectName: "example",
      roots: ["RecursiveApp", "MissingApp", "SlotApp"],
      templates: new Map([
        [
          "Layout",
          template({
            childrenSlot: missingSlotTarget,
            componentId: "Layout",
            roots: [div],
          }),
        ],
        [
          "MissingApp",
          template({ componentId: "MissingApp", roots: [missing] }),
        ],
        [
          "Recursive",
          template({ componentId: "Recursive", roots: [self, div] }),
        ],
        [
          "RecursiveApp",
          template({ componentId: "RecursiveApp", roots: [recursiveChild] }),
        ],
        ["SlotApp", template({ componentId: "SlotApp", roots: [layout] })],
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
        projectName: "example",
        rootId: "RecursiveApp",
        value: 1,
      },
      {
        frames: [
          frame("component", "Missing", 4),
          frame("dom-element", "span", 5),
        ],
        isLowerBound: true,
        limit: 0,
        metric: "dom-depth",
        projectName: "example",
        rootId: "MissingApp",
        value: 1,
      },
      {
        frames: [
          frame("component", "Layout", 6),
          frame("dom-element", "section", 8),
        ],
        isLowerBound: true,
        limit: 1,
        metric: "dom-breadth",
        projectName: "example",
        rootId: "SlotApp",
        value: 2,
      },
      {
        frames: [
          frame("component", "Layout", 6),
          frame("dom-element", "section", 8),
          frame("dom-element", "span", 5),
        ],
        isLowerBound: true,
        limit: 0,
        metric: "dom-depth",
        projectName: "example",
        rootId: "SlotApp",
        value: 2,
      },
    ]);
  });
});
