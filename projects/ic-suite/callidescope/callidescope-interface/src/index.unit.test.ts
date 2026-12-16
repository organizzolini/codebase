import { describe, expect, expectTypeOf, it } from "vitest";

import * as core from "./index";

import type {
  CallGraphResult,
  DeepStackFinding,
  MeasurementResult,
  ReactFrame,
  ReactLimits,
  ReactMetric,
  ReactNode,
  ReactNodeKind,
  ReactResult,
  ReactTemplate,
  SourceLocation,
  WideCallableFinding,
} from "./index";

const location: SourceLocation = {
  column: 1,
  filePath: "src/app.tsx",
  line: 1,
};

describe("@callidescope/interface", () => {
  it("exports what a user meets, plus the service module components", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual([
      "CALLIDESCOPE_OUTPUT_FORMATS",
      "CHECK_BREADTH",
      "CHECK_COMPONENT_BREADTH",
      "CHECK_COMPONENT_DEPTH",
      "CHECK_DEPTH",
      "CHECK_DOM_BREADTH",
      "CHECK_DOM_DEPTH",
      "CHECK_NAMES",
      "CHECK_REPORTS",
      "CHECK_SEPARATOR",
      "CallidescopeInterfaceModule",
      "CallidescopeInterfaceService",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "DEFAULT_ENTRY_POINT_DECORATORS",
      "DEFAULT_JSON_INDENTATION",
      "DEFAULT_MARKDOWN_END_MARKER",
      "DEFAULT_MARKDOWN_START_MARKER",
      "DEFAULT_PROJECT_README_HEADING",
      "InputError",
      "ProjectConfigurationError",
      "ProjectConfigurationFieldNotPermittedError",
      "ProjectConfigurationIncompleteError",
      "ProjectConfigurationMissingError",
      "ProjectConfigurationPathMissingError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
      "UnknownConfigurationFileTypeError",
    ]);
  });

  it("builds one value of each React vocabulary type", () => {
    const element: ReactNode = {
      children: [],
      kind: "dom-element",
      location,
      tagName: "div",
      targetId: undefined,
    };
    const card: ReactNode = {
      children: [element],
      kind: "component",
      location,
      tagName: "Card",
      targetId: "src/card.tsx#0",
    };
    const fragment: ReactNode = {
      children: [],
      kind: "fragment",
      location,
      tagName: "",
      targetId: undefined,
    };
    const vendored: ReactNode = {
      children: [fragment],
      kind: "vendored-component",
      location,
      tagName: "Button",
      targetId: undefined,
    };
    const template: ReactTemplate = {
      childrenSlot: card,
      componentId: "src/card.tsx#0",
      roots: [card, vendored],
    };
    const frame: ReactFrame = {
      kind: "component",
      location,
      tagName: "Card",
    };
    const finding: ReactResult = {
      frames: [frame],
      isLowerBound: true,
      limit: 2,
      metric: "component-depth",
      projectName: "example",
      rootId: "src/app.tsx#0",
      value: 3,
    };
    const limits: ReactLimits = {
      maximumComponentBreadth: 4,
      maximumComponentDepth: 2,
      maximumDomBreadth: 8,
      maximumDomDepth: 6,
    };
    const unsetLimits: ReactLimits = {};

    expect([
      template.roots.length,
      finding.value,
      limits.maximumDomDepth,
    ]).toStrictEqual([2, 3, 6]);
    expect(unsetLimits.maximumComponentDepth).toBeUndefined();

    expectTypeOf<ReactNodeKind>().toEqualTypeOf<
      "component" | "dom-element" | "fragment" | "vendored-component"
    >();
    expectTypeOf<ReactMetric>().toEqualTypeOf<
      "component-breadth" | "component-depth" | "dom-breadth" | "dom-depth"
    >();
    expectTypeOf<ReactTemplate["childrenSlot"]>().toEqualTypeOf<
      "root" | ReactNode | undefined
    >();
    expectTypeOf<CallGraphResult["reactResults"]>().toEqualTypeOf<
      readonly ReactResult[]
    >();
    expectTypeOf<DeepStackFinding>().toExtend<MeasurementResult<"depth">>();
    expectTypeOf<WideCallableFinding>().toExtend<
      MeasurementResult<"breadth">
    >();
    expectTypeOf<ReactResult>().toExtend<MeasurementResult<ReactMetric>>();
  });
});
