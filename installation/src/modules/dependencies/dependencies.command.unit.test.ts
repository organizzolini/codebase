import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../testing/environment";
import { createFakeMachine } from "../../../testing/fake-machine";
import { captureReport } from "../../../testing/report";
import { createTemporaryWorkspace } from "../../../testing/temporary-workspace";

import { DependenciesCommand } from "./dependencies.command";
import { DependenciesService } from "./dependencies.service";

import type { FakeMachine } from "../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../testing/temporary-workspace";

const INSTALL_STEPS = [
  "pnpm install",
  "nx reset",
  "uv sync --project configuration/python",
];

describe(DependenciesCommand, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];

  /** Builds the command over the real service and the given fake machine. */
  const createCommand = async (
    machine: FakeMachine = {},
  ): Promise<{
    command: DependenciesCommand;
    commands: string[];
  }> => {
    const { commands, providers } = createFakeMachine(machine);
    const { module } = await buildTestingModule(DependenciesCommand, {
      providers: [DependenciesService, ...providers],
    });

    return {
      command: await module.resolve(DependenciesCommand),
      commands,
    };
  };

  beforeEach(() => {
    workspace = createTemporaryWorkspace();
    enterWorkspace(workspace);
    report = captureReport();
  });

  afterEach(() => {
    workspace.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DependenciesCommand, {
      mocks: [DependenciesService],
    });

    expect(instance).toBeInstanceOf(DependenciesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DependenciesCommand, {
      mocks: [DependenciesService],
    });
  });

  it("installs the Node and Python dependencies in order", async () => {
    expect.hasAssertions();

    const { command: subject, commands } = await createCommand();

    await subject.run();

    expect(commands).toStrictEqual(INSTALL_STEPS);
    expect(report).toStrictEqual([
      "📦 Installing Node dependencies...",
      "✅ Node dependencies installed",
      "🔄 Resetting Nx cache...",
      "✅ Nx cache reset",
      "🐍 Setting up Python virtual environment...",
      "✅ Python dependencies installed (.venv)",
    ]);
  });

  it("leaves the Nx cache alone when run inside an Nx task", async () => {
    expect.hasAssertions();

    vi.stubEnv("NX_TASK_TARGET_PROJECT", "installation");
    const { command: subject, commands } = await createCommand();

    await subject.run();

    expect(commands).not.toContain("nx reset");
    expect(report).toContain(
      "⚠️  Skipping Nx cache reset inside an Nx task. Run `nx reset` yourself.",
    );
  });

  it("stops at the first step that fails", async () => {
    expect.hasAssertions();

    const { command: subject, commands } = await createCommand({
      responses: { "nx reset": { status: 1 } },
    });

    await expect(subject.run()).rejects.toThrow("❌ nx reset exited 1");

    expect(commands).toStrictEqual(["pnpm install", "nx reset"]);
  });
});
