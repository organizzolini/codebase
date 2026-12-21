import { describe, expect, it } from "vitest";

import * as output from "./index.js";

describe("codependix-output index", () => {
  it("exports only what renders and delivers", () => {
    expect(Object.keys(output).toSorted()).toStrictEqual([
      "AnchorNotFoundError",
      "AnchorsModule",
      "AnchorsService",
      "BoundaryOutcomeReportService",
      "BoundaryReportModule",
      "BoundaryReportService",
      "CODEPENDIX_SECTION_HEADING",
      "CombinedOutputModule",
      "CombinedOutputService",
      "DeliveryModule",
      "DeliveryService",
      "FILE_IMPORTS_MARKDOWN_SUBHEADING",
      "FORMAT_JSON",
      "FORMAT_MARKDOWN",
      "FORMAT_MERMAID",
      "FORMAT_NAMES",
      "MARKDOWN_SECTION_INTRO_LINE",
      "MermaidModule",
      "MermaidService",
      "NESTJS_MODULES_MARKDOWN_SUBHEADING",
      "NX_PROJECTS_MARKDOWN_SUBHEADING",
      "PATH_ARROW",
      "PATH_FORMAT_NAMES",
      "PATH_MERMAID_HEADER",
      "PYTHON_IMPORTS_MARKDOWN_SUBHEADING",
      "PathReportModule",
      "PathReportService",
      "ReportingModule",
      "ReportingService",
      "buildEndMarker",
      "buildNoPathMessage",
      "buildStartMarker",
    ]);
  });
});
