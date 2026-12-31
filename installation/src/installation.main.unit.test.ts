import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("./installation.module", () => ({
  MainModule: function MainModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("./installation.main"),
  logsToStandardError: true,
  rootModuleName: "MainModule",
});
