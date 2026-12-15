import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";

import { ImportReviewModule } from "./import-review.module";
import { ImportReviewService } from "./import-review.service";
import { ReviewDocumentModule } from "./modules/review-document/review-document.module";

describe(ImportReviewModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(
      ImportReviewModule,
      RecordCoinagesModule,
      ReviewDocumentModule,
    );
    expectModuleExports(ImportReviewModule, ImportReviewService);
  });
});
