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
      "ComparisonDeliveryModule",
      "ComparisonDeliveryService",
      "ComparisonModule",
      "ComparisonService",
      "FileImportsWorkspaceGraphService",
      "GraphReaderService",
      "MeasurementModule",
      "MeasurementService",
      "ModuleGraphService",
      "NOTHING_CHANGED",
      "NeighborhoodService",
      "NestjsModulesWorkspaceGraphService",
      "NestjsProjectService",
      "PathQueryService",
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
