import { describe, expect, it } from "vitest";

import * as core from "./index.js";

describe("conformetry-core index", () => {
  it("exports the analysis, discovery, and rendering surface", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "DifferencesModule",
        "DifferencesService",
        "EMPTY_TEMPLATE_SCORE",
        "FilesModule",
        "FilesService",
        "GenerationModule",
        "GenerationService",
        "InstanceDiscoveryModule",
        "InstanceDiscoveryService",
        "InstanceGroupModule",
        "InstanceGroupService",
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
        "MissingSubstitutionError",
        "PythonBridgeService",
        "PythonModule",
        "PythonService",
        "RenderingModule",
        "RenderingService",
        "RunnerModule",
        "RunnerService",
        "ScoringModule",
        "ScoringService",
        "TemplateDiscoveryModule",
        "TemplateDiscoveryService",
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
