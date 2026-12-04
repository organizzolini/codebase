import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ReferenceDocumentModule } from "./reference-document.module";
import { ReferenceDocumentService } from "./reference-document.service";

describe(ReferenceDocumentModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(ReferenceDocumentModule, ReferenceDocumentService);
    expectModuleExports(ReferenceDocumentModule, ReferenceDocumentService);
  });
});
