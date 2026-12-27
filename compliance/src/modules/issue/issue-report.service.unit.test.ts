import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { IssueReportService } from "./issue-report.service";

describe(IssueReportService, () => {
  let service: IssueReportService;

  beforeAll(async () => {
    const built = await buildTestingModule(IssueReportService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IssueReportService);

    expect(instance).toBeInstanceOf(IssueReportService);
  });

  it("separates phases with a blank line and counts failures", () => {
    const report = service.compose([
      { failures: [], lines: ["first"] },
      { failures: [], lines: [] },
      { failures: ["bad"], lines: ["second", "bad"] },
    ]);

    expect(report).toStrictEqual({
      failureCount: 1,
      lines: ["first", "", "second", "bad"],
    });
  });
});
