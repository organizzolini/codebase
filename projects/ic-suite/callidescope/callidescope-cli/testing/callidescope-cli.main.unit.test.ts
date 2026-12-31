import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("../src/callidescope-cli.module", () => ({
  CallidescopeCliModule: function CallidescopeCliModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/callidescope-cli.main"),
  logsToStandardError: true,
  rootModuleName: "CallidescopeCliModule",
});
