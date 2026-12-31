import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("codependix-input index", () => {
  it("exports only what reads a workspace", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "ConfigurationModule",
      "ConfigurationService",
      "DEFAULT_DESCRIPTION",
      "InertFactoriesService",
      "ModuleClassesModule",
      "ModuleClassesService",
      "ModuleDeclarationsService",
      "NestjsSourceModule",
      "NestjsSourceService",
      "ProjectFilesModule",
      "ProjectFilesService",
      "PythonImportGraphService",
      "PythonImportParserService",
      "PythonModule",
      "PythonProjectService",
      "PythonService",
      "TypescriptCompilerService",
      "TypescriptImportGraphService",
      "TypescriptLoaderService",
      "TypescriptModule",
      "TypescriptProjectService",
      "TypescriptService",
      "codependixConfigurationSchema",
    ]);
  });
});
