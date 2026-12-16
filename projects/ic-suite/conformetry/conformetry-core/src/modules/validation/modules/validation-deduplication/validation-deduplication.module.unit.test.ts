import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ValidationDeduplicationModule } from "./validation-deduplication.module";
import { ValidationDeduplicationService } from "./validation-deduplication.service";

describe(ValidationDeduplicationModule, () => {
  it("exports and provides ValidationDeduplicationService", () => {
    expectModuleExports(
      ValidationDeduplicationModule,
      ValidationDeduplicationService,
    );
    expectModuleProvides(
      ValidationDeduplicationModule,
      ValidationDeduplicationService,
    );
  });
});
