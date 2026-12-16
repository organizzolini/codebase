import { describe, expect, expectTypeOf, it } from "vitest";

import * as core from "./index";

import type {
  CallGraphResult,
  DeepStackFinding,
  ReactFrame,
  ReactMetric,
  ReactNodeKind,
  ReactResult,
  SourceLocation,
  WideCallableFinding,
  WriteMarkdownArguments,
  WriteMarkdownOutput,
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

    expect(finding.value).toBe(3);

    expectTypeOf<ReactNodeKind>().toEqualTypeOf<
      "component" | "dom-element" | "fragment" | "vendored-component"
    >();
    expectTypeOf<ReactMetric>().toEqualTypeOf<
      "component-breadth" | "component-depth" | "dom-breadth" | "dom-depth"
    >();
    expectTypeOf<CallGraphResult["reactResults"]>().toEqualTypeOf<
      readonly ReactResult[]
    >();
    expectTypeOf<DeepStackFinding["metric"]>().toEqualTypeOf<"depth">();
    expectTypeOf<WideCallableFinding["metric"]>().toEqualTypeOf<"breadth">();
    expectTypeOf<ReactResult["metric"]>().toEqualTypeOf<ReactMetric>();
  });

  // A user writes the `writeBlock` hook, so they must be able to name what it is handed.
  it("exports the arguments of the user's writeBlock hook", () => {
    expectTypeOf<
      Parameters<WriteMarkdownOutput>[0]
    >().toEqualTypeOf<WriteMarkdownArguments>();
    expectTypeOf<WriteMarkdownArguments["check"]>().toEqualTypeOf<boolean>();
  });
});
