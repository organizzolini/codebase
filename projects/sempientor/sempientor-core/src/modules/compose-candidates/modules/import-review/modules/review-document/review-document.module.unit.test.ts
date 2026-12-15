import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ReviewDocumentModule } from "./review-document.module";
import { ReviewDocumentService } from "./review-document.service";

describe(ReviewDocumentModule, () => {
  it("exports the service", () => {
    expectModuleExports(ReviewDocumentModule, ReviewDocumentService);
  });
});
