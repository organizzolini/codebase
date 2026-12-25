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

  it("names an input error for the command line it refuses", () => {
    const error = new core.InputError("Retype the flags.");

    expect(error.name).toBe("InputError");
    expect(error.message).toBe("Retype the flags.");
  });

  it("raises each error with its subject in the message", () => {
    const errors: Error[] = [
      new core.UnknownConfigurationFileTypeError("a.txt"),
      new core.ConfigurationFileNotFoundError("a.ts"),
      new core.ConfigurationPathRequiredError("--config flag"),
      new core.ProjectConfigurationPathRequiredError("executor option"),
      new core.ProjectTsconfigPathRequiredError("plugin option"),
      new core.ProjectConfigurationPathMissingError("workspace.config.ts"),
      new core.ProjectConfigurationMissingError({
        filePath: "packages/a/callidescope.config.ts",
        project: "packages/a",
      }),
      new core.ProjectConfigurationIncompleteError({
        field: "write.mermaid",
        project: "packages/a",
      }),
      new core.ProjectConfigurationFieldNotPermittedError({
        field: "excludeFrom",
        permittedFields: "limits and exclude",
        project: "packages/a",
      }),
      new core.ProjectConfigurationError({
        cause: new Error("unreadable"),
        configurationPath: "packages/a/callidescope.config.ts",
        project: "packages/a",
      }),
    ];

    expect(errors.map((error) => error.name)).toStrictEqual([
      "UnknownConfigurationFileTypeError",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
      "ProjectConfigurationPathMissingError",
      "ProjectConfigurationMissingError",
      "ProjectConfigurationIncompleteError",
      "ProjectConfigurationFieldNotPermittedError",
      "ProjectConfigurationError",
    ]);
    expect(errors[2]?.message).toContain("--config flag");
    expect(errors[8]?.message).toContain("may set limits and exclude");
    expect(errors[9]?.message).toContain("unreadable");
    expect(errors[9]?.cause).toBeInstanceOf(Error);
  });

  it("explains a project error that has no cause message", () => {
    const error = new core.ProjectConfigurationError({
      cause: "boom",
      configurationPath: "a.ts",
      project: "packages/a",
    });

    expect(error.message).toContain("It could not be read");
  });
});
