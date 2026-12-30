import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/sempientor-cli.module", () => ({
  SempientorCliModule: function SempientorCliModule() {
    return undefined;
  },
}));

// Standard output carries only a command's result.
describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/sempientor-cli.main"),
  logsToStandardError: true,
  rootModuleName: "SempientorCliModule",
});
