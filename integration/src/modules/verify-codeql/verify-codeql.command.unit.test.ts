import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VerifyCodeqlCommand } from "./verify-codeql.command";
import { VerifyCodeqlService } from "./verify-codeql.service";

describe(VerifyCodeqlCommand, () => {
  const moduleOptions = { mocks: [VerifyCodeqlService] };
  const originalExitCode = process.exitCode;
  let infoLines: string[];
  let errorLines: string[];

  beforeEach(() => {
    process.exitCode = undefined;
    infoLines = [];
    errorLines = [];
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      infoLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      errorLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      VerifyCodeqlCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(VerifyCodeqlCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(VerifyCodeqlCommand, moduleOptions);
  });

  it("prints the pass message and sets exit code 0 when verification passes", async () => {
    expect.hasAssertions();

    const service = createMock<VerifyCodeqlService>({
      verify: vi.fn<VerifyCodeqlService["verify"]>().mockResolvedValue({
        kind: "pass",
        message: "✅ CodeQL passed.",
      }),
    });
    const { instance } = await buildTestingModule(VerifyCodeqlCommand, {
      providers: [{ provide: VerifyCodeqlService, useValue: service }],
    });

    await instance.run();

    expect(process.exitCode).toBe(0);
    expect(infoLines).toStrictEqual(["✅ CodeQL passed."]);
    expect(errorLines).toStrictEqual([]);
  });

  it("prints an error annotation and sets exit code 1 when verification fails", async () => {
    expect.hasAssertions();

    const service = createMock<VerifyCodeqlService>({
      verify: vi.fn<VerifyCodeqlService["verify"]>().mockResolvedValue({
        kind: "fail",
        message: "CodeQL check run concluded with 'failure'.",
      }),
    });
    const { instance } = await buildTestingModule(VerifyCodeqlCommand, {
      providers: [{ provide: VerifyCodeqlService, useValue: service }],
    });

    await instance.run();

    expect(process.exitCode).toBe(1);
    expect(errorLines).toStrictEqual([
      "::error::CodeQL check run concluded with 'failure'.",
    ]);
    expect(infoLines).toStrictEqual([]);
  });
});
