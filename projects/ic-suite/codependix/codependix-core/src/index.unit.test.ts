import { describe, expect, it } from "vitest";

import * as index from "./index.js";

describe("codependix-core index", () => {
  it("exports only the runtime surface others use", () => {
    expect(Object.keys(index).toSorted()).toStrictEqual([
      "BoundariesService",
      "BoundaryCheckService",
      "BoundaryCyclesService",
      "BoundaryFailureService",
      "BoundaryGraphService",
      "BoundarySelectorService",
      "BranchComparisonModule",
      "BranchComparisonService",
      "ComparisonModule",
      "ComparisonService",
      "FileImportsWorkspaceGraphService",
      "MeasurementService",
      "ModuleGraphService",
      "NOTHING_CHANGED",
      "NeighborhoodService",
      "NestjsModulesWorkspaceGraphService",
      "NestjsProjectService",
      "PathQueryService",
      "ProjectFilesService",
      "PythonImportGraphService",
      "PythonImportParserService",
      "PythonProjectService",
      "PythonService",
      "RunContextService",
      "RunModule",
      "RunService",
      "TypescriptImportGraphService",
      "TypescriptProjectService",
      "TypescriptService",
      "WorkspaceGraphService",
    ]);
  });
});
