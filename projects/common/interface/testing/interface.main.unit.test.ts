import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/interface.module", () => ({
  InterfaceModule: function InterfaceModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/interface.main"),
  rootModuleName: "InterfaceModule",
});
