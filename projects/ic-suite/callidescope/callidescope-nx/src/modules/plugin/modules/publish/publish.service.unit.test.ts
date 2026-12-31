import { CallidescopeService, RunService } from "@callidescope/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VerdictService } from "../verdict/verdict.service";

import { PublishService } from "./publish.service";

import type {
  CallidescopeMeasurement,
  PreparedRun,
  TracedRunArguments,
} from "@callidescope/core";

const MOCKS = [CallidescopeService, RunService, VerdictService];

const PREPARED = createMock<PreparedRun>({
  configuration: {
    write: {
      json: { path: "report.json" },
      markdown: { path: "codebase.md" },
      mermaid: undefined,
    },
  },
});

const OUTCOME = createMock<CallidescopeMeasurement>({
  writeByProject: new Map([
    ["packages/alpha", { markdown: { path: "a.md" } }],
    ["packages/beta", { markdown: { path: "b.md" } }],
  ]),
});

const ARGUMENTS = {
  configurationPath: "callidescope.config.ts",
  workspaceRoot: "/workspace",
};

const SCOPE = {
  directories: ["packages/alpha", "packages/beta"],
  judgedProjectNames: ["packages/alpha"],
};

describe(PublishService, () => {
  let built: Awaited<ReturnType<typeof buildTestingModule<PublishService>>>;

  beforeEach(async () => {
    built = await buildTestingModule(PublishService, { mocks: MOCKS });
    built
      .mock(RunService)
      .prepare.mockResolvedValue({ failed: false, prepared: PREPARED });
    built
      .mock(RunService)
      .render.mockReturnValue({ failed: false, report: "# Report" });
    built.mock(CallidescopeService).measure.mockResolvedValue(OUTCOME);
    built.mock(VerdictService).judge.mockReturnValue({
      findings: { deepStacks: [], wideCallables: [] },
      ok: true,
      reason: undefined,
      unreadProjectNames: [],
    });
  });

  /** What the one write was handed. */
  function written(): TracedRunArguments | undefined {
    return built.mock(RunService).sync.mock.calls[0]?.[0];
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PublishService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(PublishService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PublishService, { mocks: MOCKS });
  });

  it("writes every destination of the workspace, judging nothing", async () => {
    await expect(built.instance.publish(ARGUMENTS)).resolves.toStrictEqual({
      ok: true,
      report: "# Report",
    });
    expect(built.mock(RunService).prepare).toHaveBeenCalledWith({
      options: {
        config: "callidescope.config.ts",
        format: "markdown",
        write: true,
      },
      workingDirectory: "/workspace",
    });
    expect(written()).toStrictEqual({ outcome: OUTCOME, prepared: PREPARED });
    expect(built.mock(VerdictService).judge).not.toHaveBeenCalled();
  });

  it("writes the judged projects' own destinations alone", async () => {
    await built.instance.publish({ ...ARGUMENTS, scope: SCOPE });

    expect(built.mock(RunService).prepare).toHaveBeenCalledWith(
      expect.objectContaining({
        options: expect.objectContaining({
          directories: SCOPE.directories,
        }) as unknown,
      }),
    );
    expect([...(written()?.outcome.writeByProject.keys() ?? [])]).toStrictEqual(
      ["packages/alpha"],
    );
    expect(written()?.prepared.configuration.write).toStrictEqual({
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    });
  });

  it.each([
    [undefined, "# Report"],
    ["Too deep.", "# Report\nToo deep."],
  ])("fails over a limit, saying %j", async (explanation, report) => {
    built.mock(VerdictService).judge.mockReturnValue({
      findings: { deepStacks: [], wideCallables: [] },
      ok: false,
      reason: undefined,
      unreadProjectNames: [],
    });
    built.mock(VerdictService).explain.mockReturnValue(explanation);

    await expect(
      built.instance.publish({ ...ARGUMENTS, scope: SCOPE }),
    ).resolves.toStrictEqual({
      ok: false,
      report,
    });
  });

  it("writes nothing for a refused command line", async () => {
    built.mock(RunService).prepare.mockResolvedValue({
      failed: true,
      rejection: { kind: "command-line", reasons: ["no", "such"] },
    });

    await expect(built.instance.publish(ARGUMENTS)).resolves.toStrictEqual({
      ok: false,
      report: "no such",
    });
    expect(built.mock(CallidescopeService).measure).not.toHaveBeenCalled();
  });

  it("writes nothing for a declared address that resolves to nothing", async () => {
    built.mock(RunService).render.mockReturnValue({
      failed: true,
      rejection: { kind: "configuration", reasons: ["unresolved"] },
    });

    await expect(built.instance.publish(ARGUMENTS)).resolves.toStrictEqual({
      ok: false,
      report: "unresolved",
    });
    expect(built.mock(RunService).sync).not.toHaveBeenCalled();
  });
});
