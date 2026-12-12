import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { BlockMeaningModule } from "./block-meaning.module";
import { BlockMeaningService } from "./block-meaning.service";

describe(BlockMeaningModule, () => {
  it("exports the service", () => {
    expectModuleExports(BlockMeaningModule, BlockMeaningService);
  });
});
