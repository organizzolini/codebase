import { describe, expect, expectTypeOf, it } from "vitest";

import * as core from "./index";

import type {
  CallGraphResult,
  RenderFinding,
  RenderFrame,
  RenderLimits,
  RenderMetric,
  RenderNode,
  RenderNodeKind,
  RenderTemplate,
  SourceLocation,
} from "./index";

const location: SourceLocation = {
  column: 1,
  filePath: "src/app.tsx",
  line: 1,
};

describe("@callidescope/core", () => {
  it("exports the service module components", () => {
    expect(Object.keys(core)).toStrictEqual([
      "CallidescopeCoreModule",
      "CallidescopeCoreService",
    ]);
  });

  it("builds one value of each render vocabulary type", () => {
    const element: RenderNode = {
      children: [],
      kind: "dom-element",
      location,
      tagName: "div",
      targetId: undefined,
    };
    const card: RenderNode = {
      children: [element],
      kind: "component",
      location,
      tagName: "Card",
      targetId: "src/card.tsx#0",
    };
    const fragment: RenderNode = {
      children: [],
      kind: "fragment",
      location,
      tagName: "",
      targetId: undefined,
    };
    const vendored: RenderNode = {
      children: [fragment],
      kind: "vendored-component",
      location,
      tagName: "Button",
      targetId: undefined,
    };
    const template: RenderTemplate = {
      childrenSlot: card,
      componentId: "src/card.tsx#0",
      roots: [card, vendored],
    };
    const frame: RenderFrame = {
      kind: "component",
      location,
      tagName: "Card",
    };
    const finding: RenderFinding = {
      frames: [frame],
      isLowerBound: true,
      limit: 2,
      metric: "component-depth",
      rootId: "src/app.tsx#0",
      value: 3,
    };
    const limits: RenderLimits = {
      maximumComponentBreadth: 4,
      maximumComponentDepth: 2,
      maximumDomBreadth: 8,
      maximumDomDepth: 6,
    };
    const unsetLimits: RenderLimits = {};

    expect([
      template.roots.length,
      finding.value,
      limits.maximumDomDepth,
    ]).toStrictEqual([2, 3, 6]);
    expect(unsetLimits.maximumComponentDepth).toBeUndefined();

    expectTypeOf<RenderNodeKind>().toEqualTypeOf<
      "component" | "dom-element" | "fragment" | "vendored-component"
    >();
    expectTypeOf<RenderMetric>().toEqualTypeOf<
      "component-breadth" | "component-depth" | "dom-breadth" | "dom-depth"
    >();
    expectTypeOf<RenderTemplate["childrenSlot"]>().toEqualTypeOf<
      "root" | RenderNode | undefined
    >();
    expectTypeOf<CallGraphResult["renderFindings"]>().toEqualTypeOf<
      readonly RenderFinding[]
    >();
  });
});
