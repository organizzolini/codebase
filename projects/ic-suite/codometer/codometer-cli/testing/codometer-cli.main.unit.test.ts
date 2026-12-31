import { CommandFactory } from "nest-commander";
import { describe, expect, it, vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/codometer-cli.module", () => ({
  CodometerCliModule: function CodometerCliModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/codometer-cli.main"),
  logsToStandardError: true,
  rootModuleName: "CodometerCliModule",
});

describe("main", () => {
  it("measures when no command is named", async () => {
    vi.resetModules();
    const run = vi.spyOn(CommandFactory, "run").mockResolvedValue();
    vi.spyOn(process, "argv", "get").mockReturnValue(["node", "codometer"]);
    const setArguments = vi.spyOn(process, "argv", "set");

    await import("../src/codometer-cli.main");

    expect(run).toHaveBeenCalledTimes(1);
    expect(setArguments).toHaveBeenCalledExactlyOnceWith([
      "node",
      "codometer",
      "measure",
    ]);
  });
});
