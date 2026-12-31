import { CommandFactory } from "nest-commander";
import { describe, expect, it, vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/conformetry-cli.module", () => ({
  ConformetryCliModule: function ConformetryCliModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/conformetry-cli.main"),
  logsToStandardError: true,
  rootModuleName: "ConformetryCliModule",
});

describe("main", () => {
  it("handles a refused command line, leaving argv alone", async () => {
    vi.resetModules();
    const run = vi.spyOn(CommandFactory, "run").mockResolvedValue();
    const commandLine = [...process.argv];

    await import("../src/conformetry-cli.main");

    expect(run.mock.calls[0]?.[1]).toHaveProperty("errorHandler");
    expect(process.argv).toStrictEqual(commandLine);
  });
});
