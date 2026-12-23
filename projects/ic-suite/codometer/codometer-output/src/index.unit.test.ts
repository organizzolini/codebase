import { describe, expect, it } from "vitest";

import * as output from "./index.js";

describe("codometer-output index", () => {
  it("exports only what renders and delivers a measurement", () => {
    expect(Object.keys(output).toSorted()).toStrictEqual(
      [
        "ABSENT_LABEL",
        "CODOMETER_MARKERS",
        "CONFIGURATION_HEADING",
        "ComparisonModule",
        "ComparisonService",
        "DeliveryModule",
        "DeliveryService",
        "DocumentsModule",
        "DocumentsService",
        "HEADING",
        "JsonModule",
        "JsonService",
        "LIMIT_TABLE_COLUMNS",
        "MarkdownModule",
        "MarkdownService",
        "MissingMarkdownPathError",
        "REPORT_GLOBS",
        "RenderConfigurationModule",
        "RenderConfigurationService",
        "RenderFormatModule",
        "RenderFormatService",
        "RenderModule",
        "RenderService",
        "ReportsModule",
        "ReportsService",
        "SIZE_METRIC_SUFFIX",
        "TABLE_HEADER",
        "codometerReportSchema",
      ].toSorted(),
    );
  });
});
