import { describe, expect, it } from "vitest";

import * as input from "./index.js";

describe("codependix-input index", () => {
  it("exports only what reads a workspace", () => {
    expect(Object.keys(input).toSorted()).toStrictEqual([
      "ConfigurationModule",
      "ConfigurationService",
      "DEFAULT_DESCRIPTION",
      "ProjectFilesModule",
      "ProjectFilesService",
      "PythonImportGraphService",
      "PythonImportParserService",
      "PythonModule",
      "PythonProjectService",
      "PythonService",
      "TypescriptImportGraphService",
      "TypescriptModule",
      "TypescriptProjectService",
      "TypescriptService",
      "codependixConfigurationSchema",
    ]);
  });
});
