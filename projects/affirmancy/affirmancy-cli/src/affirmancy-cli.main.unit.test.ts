import { CommandFactory } from "nest-commander";
import { vi } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

vi.mock("./affirmancy-cli.module", () => ({
  AffirmancyCliModule: function AffirmancyCliModule() {
    return undefined;
  },
}));

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("./affirmancy-cli.main"),
  rootModuleName: "AffirmancyCliModule",
});
