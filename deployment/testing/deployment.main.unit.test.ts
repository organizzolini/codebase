import { CommandFactory } from "nest-commander";

import { describeCommandMain } from "@codebase/testing/nestjs";

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("../src/deployment.main"),
  rootModuleName: "MainModule",
});
