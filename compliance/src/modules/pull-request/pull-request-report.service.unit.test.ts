import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestReportService } from "./pull-request-report.service";

import type { CheckOutcome } from "./pull-request.types";

const passing: CheckOutcome = {
  failures: [],
  heading: "h",
  remediationCommands: [],
  successMessage: "✅ ok",
};
const failing: CheckOutcome = {
  failures: ["bad"],
  heading: "❌ heading",
  remediationCommands: ["fix it"],
  successMessage: "✅ unused",
};

describe(PullRequestReportService, () => {
  let service: PullRequestReportService;

  beforeAll(async () => {
    const built = await buildTestingModule(PullRequestReportService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PullRequestReportService);

    expect(instance).toBeInstanceOf(PullRequestReportService);
  });

  it("reports a passing check by its success message", () => {
    expect(
      service.compose({
        outcomes: [passing],
        writeFailures: [],
        writeLines: [],
      }),
    ).toStrictEqual({ failureCount: 0, lines: ["✅ ok"] });
  });

  it("reports failures with their remediation, after the write section", () => {
    const report = service.compose({
      outcomes: [failing, passing],
      writeFailures: ["write broke"],
      writeLines: ["wrote"],
    });

    expect(report.failureCount).toBe(2);
    expect(report.lines).toStrictEqual([
      "wrote",
      "- write broke",
      "",
      "❌ heading",
      "",
      "- bad",
      "",
      "🔧 Fix with:",
      "",
      "- fix it",
      "",
      "✅ ok",
    ]);
  });

  it("omits the fix section when there is nothing to run", () => {
    const report = service.compose({
      outcomes: [{ ...failing, remediationCommands: [] }],
      writeFailures: [],
      writeLines: [],
    });

    expect(report.lines).not.toContain("🔧 Fix with:");
  });
});
