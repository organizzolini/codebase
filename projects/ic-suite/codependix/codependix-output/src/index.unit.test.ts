import { describe, expect, it } from "vitest";

import * as output from "./index.js";

describe("codependix-output index", () => {
  it("exports only what renders and delivers", () => {
    expect(Object.keys(output).toSorted()).toStrictEqual([
      "AnchorsService",
      "BoundaryOutcomeReportService",
      "BoundaryReportModule",
      "BoundaryReportService",
      "CombinedOutputModule",
      "CombinedOutputService",
      "ComparisonReportModule",
      "ComparisonReportService",
      "DeliveryModule",
      "DeliveryService",
      "FILE_IMPORTS_MARKDOWN_SUBHEADING",
      "FORMAT_MARKDOWN",
      "FORMAT_NAMES",
      "MARKDOWN_SECTION_INTRO_LINE",
      "MermaidModule",
      "MermaidService",
      "NESTJS_MODULES_MARKDOWN_SUBHEADING",
      "NX_PROJECTS_MARKDOWN_SUBHEADING",
      "PATH_FORMAT_NAMES",
      "PYTHON_IMPORTS_MARKDOWN_SUBHEADING",
      "PathReportModule",
      "PathReportService",
      "ReportingModule",
      "ReportingService",
    ]);
  });
});
