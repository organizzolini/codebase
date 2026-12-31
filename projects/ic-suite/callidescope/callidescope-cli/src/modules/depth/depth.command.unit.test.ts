import { ConfigurationModule } from "@callidescope/input";
import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { describeCallableReportCommand } from "../../../testing/callable-report-command";
import { CallableReportService } from "../callable-report/callable-report.service";

import { DepthCommand } from "./depth.command";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the command is built from in every test that builds it. */
const COMMAND_MODULE: TestingModuleOptions = {
  imports: [ConfigurationModule],
  mocks: [CallableReportService],
};

describe(DepthCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DepthCommand, COMMAND_MODULE);

    expect(instance).toBeInstanceOf(DepthCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DepthCommand, COMMAND_MODULE);
  });

  describeCallableReportCommand("depth", DepthCommand, COMMAND_MODULE);
});
