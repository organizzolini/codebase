import { describe, expect, it } from "vitest";

import * as core from "./index.js";

describe("conformetry-core index", () => {
  it("exports the union of the folded analysis packages", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "DEFAULT_ERROR_WEIGHT",
        "DifferencesModule",
        "DifferencesService",
        "EMPTY_TEMPLATE_SCORE",
        "FilesModule",
        "FilesService",
        "GenerationModule",
        "GenerationService",
        "JsonComparisonService",
        "JsonModule",
        "JsonService",
        "JupyterModule",
        "JupyterNotebookService",
        "JupyterService",
        "LanguagesModule",
        "LanguagesService",
        "MarkdownModule",
        "MarkdownNodesService",
        "MarkdownService",
        "MarkdownTreeService",
        "PERFECT_SCORE",
        "PythonBridgeService",
        "PythonModule",
        "PythonService",
        "RunnerModule",
        "RunnerService",
        "ScoringModule",
        "ScoringService",
        "TextModule",
        "TextService",
        "TypescriptCommentsService",
        "TypescriptModule",
        "TypescriptNodesService",
        "TypescriptService",
        "TypescriptTreeService",
        "ValidationDeduplicationService",
        "ValidationFindingsService",
        "ValidationModule",
        "ValidationScoringService",
        "ValidationService",
      ].toSorted(),
    );
  });
});
