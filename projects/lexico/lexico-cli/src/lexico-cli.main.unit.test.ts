import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("./lexico-cli.module", () => ({
  MainModule: function MainModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("./lexico-cli.main"),
  rootModuleName: "MainModule",
});
