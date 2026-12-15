import { beforeEach, describe, expect, it, vi } from "vitest";

import { runSourceCommand } from "./source-command.utilities";

import type { Command, CommandResult } from "../../command.types";
import type * as CommandUtilities from "../../command.utilities";

// 🧪 Tests

const { createCommand, run } = vi.hoisted(() => {
  const runCommand = vi.fn<() => Promise<CommandResult>>();
  const command: Command = {
    inDirectory: () => command,
    run: runCommand,
    withEnvironment: () => command,
    withTimeout: () => command,
  };

  return {
    createCommand: vi.fn<typeof CommandUtilities.createCommand>(() => command),
    run: runCommand,
  };
});

vi.mock(import("../../command.utilities"), async (importOriginal) => {
  const mocks = await import("../../../mocks/mocks.utilities");

  return mocks.mockPartially(await importOriginal<typeof CommandUtilities>(), {
    createCommand,
  });
});

const ENTRY = "/package/testing/report.main.ts";

describe(runSourceCommand, () => {
  beforeEach(() => {
    createCommand.mockClear();
    run.mockResolvedValue({
      exitCode: 0,
      stderr: "diagnostic",
      stdout: "{}",
      timedOut: false,
    });
  });

  it("runs the entry through swc with its arguments, in its directory", async () => {
    await runSourceCommand({
      args: ["alpha", "beta"],
      directory: "/package",
      entry: ENTRY,
    });

    expect(createCommand).toHaveBeenCalledWith(
      "node",
      ["--import", "@swc-node/register/esm-register", ENTRY, "alpha", "beta"],
      { directory: "/package", environment: { FORCE_COLOR: "0" } },
    );
  });

  it("forces color off, whatever the caller asks", async () => {
    await runSourceCommand({
      entry: ENTRY,
      environment: { FORCE_COLOR: "1", GREETING: "salve" },
    });

    expect(createCommand).toHaveBeenCalledWith("node", expect.any(Array), {
      environment: { FORCE_COLOR: "0", GREETING: "salve" },
    });
  });

  it("names the tsconfig through SWC_NODE_PROJECT", async () => {
    await runSourceCommand({
      entry: ENTRY,
      tsconfig: "/package/configuration/tsconfig.json",
    });

    expect(createCommand).toHaveBeenCalledWith("node", expect.any(Array), {
      environment: {
        FORCE_COLOR: "0",
        SWC_NODE_PROJECT: "/package/configuration/tsconfig.json",
      },
    });
  });

  it("passes its timeout to the command", async () => {
    await runSourceCommand({ entry: ENTRY, timeout: 1 });

    expect(createCommand).toHaveBeenCalledWith("node", expect.any(Array), {
      environment: { FORCE_COLOR: "0" },
      timeout: 1,
    });
  });

  it("returns the command's streams and exit code", async () => {
    run.mockResolvedValue({
      exitCode: 3,
      stderr: "diagnostic",
      stdout: '{"ok":true}',
      timedOut: false,
    });

    await expect(runSourceCommand({ entry: ENTRY })).resolves.toStrictEqual({
      exitCode: 3,
      stderr: "diagnostic",
      stdout: '{"ok":true}',
    });
  });

  it("reports an exit code of 1 when the command never exited on its own", async () => {
    run.mockResolvedValue({
      exitCode: undefined,
      stderr: "",
      stdout: "",
      timedOut: true,
    });

    await expect(runSourceCommand({ entry: ENTRY })).resolves.toMatchObject({
      exitCode: 1,
    });
  });
});
