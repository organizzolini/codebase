import { CommandFactory } from "nest-commander";
import { describe, expect, it, vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

import type { MockInstance } from "vitest";

vi.mock("../src/codependix-cli.module", () => ({
  CodependixCliModule: function CodependixCliModule() {
    return undefined;
  },
}));

/** Runs the main file until it ends the process. */
async function importMain(): Promise<MockInstance<typeof process.exit>> {
  const exit = vi
    .spyOn(process, "exit")
    .mockImplementation(vi.fn<() => never>());

  await import("../src/codependix-cli.main");
  await vi.waitFor(() => {
    expect(exit).toHaveBeenCalledExactlyOnceWith();
  });

  return exit;
}

describeCommandMain({
  commandFactory: CommandFactory,
  importMain,
  logsToStandardError: true,
  rootModuleName: "CodependixCliModule",
});

describe("main", () => {
  it("ends the process once the command has run and its output is written", async () => {
    vi.resetModules();
    const run = vi.spyOn(CommandFactory, "run").mockResolvedValue();

    expect(run).toHaveBeenCalledBefore(await importMain());
  });
});
