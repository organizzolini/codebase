import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ImportReviewModule } from "./import-review.module";
import { ImportReviewService } from "./import-review.service";

describe(ImportReviewModule, () => {
  it("exports the service", () => {
    expectModuleExports(ImportReviewModule, ImportReviewService);
  });
});
