import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { StepSummaryService } from "./step-summary.service";

describe(StepSummaryService, () => {
  let service: StepSummaryService;

  beforeAll(async () => {
    const built = await buildTestingModule(StepSummaryService);

    service = built.instance;
  });

  beforeEach(() => {
    overrideEnvironment({ GITHUB_STEP_SUMMARY: undefined });
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(StepSummaryService);

    expect(instance).toBeInstanceOf(StepSummaryService);
  });

  it("only echoes the report when there is no step summary", () => {
    service.publish(["a", "b"]);

    expect(console.info).toHaveBeenCalledTimes(2);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("echoes and mirrors the report into the step summary", () => {
    const summary = path.join(createTemporaryDirectory("report"), "summary.md");
    overrideEnvironment({ GITHUB_STEP_SUMMARY: summary });
    service.publish(["a", "b"]);

    expect(console.info).toHaveBeenCalledTimes(2);
    expect(readFileSync(summary, "utf8")).toBe("a\nb\n");
  });

  it("does not touch the step summary for an empty report", () => {
    const summary = path.join(createTemporaryDirectory("report"), "summary.md");
    overrideEnvironment({ GITHUB_STEP_SUMMARY: summary });
    service.publish([]);

    expect(existsSync(summary)).toBe(false);
  });

  it("warns when the step summary cannot be written", () => {
    overrideEnvironment({
      GITHUB_STEP_SUMMARY: path.join(
        createTemporaryDirectory("report"),
        "missing",
        "summary.md",
      ),
    });
    service.publish(["a"]);

    expect(console.warn).toHaveBeenCalledExactlyOnceWith(
      "⚠️ Unable to write the report to GITHUB_STEP_SUMMARY",
    );
  });
});
