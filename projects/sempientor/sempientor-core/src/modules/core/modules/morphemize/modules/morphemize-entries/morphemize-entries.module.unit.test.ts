import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { MorphemizeEntriesModule } from "./morphemize-entries.module";
import { MorphemizeEntriesService } from "./morphemize-entries.service";

describe(MorphemizeEntriesModule, () => {
  it("exports the service", () => {
    expectModuleExports(MorphemizeEntriesModule, MorphemizeEntriesService);
  });
});
