import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/integration.module", () => ({
  MainModule: function MainModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/integration.main"),
  rootModuleName: "MainModule",
});
