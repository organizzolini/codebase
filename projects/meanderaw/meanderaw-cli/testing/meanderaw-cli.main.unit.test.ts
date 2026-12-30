import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/meanderaw-cli.module", () => ({
  MainModule: function MainModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/meanderaw-cli.main"),
  rootModuleName: "MainModule",
});
