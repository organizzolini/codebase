import { VocabularyModule } from "@coinagerie/core";
import { ConfigurationModule } from "@coinagerie/input";
import { DeliveryModule } from "@coinagerie/output";
import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CheckModule } from "./check.module";
import { CheckService } from "./check.service";

describe(CheckModule, () => {
  it("exports and provides CheckService", () => {
    expectModuleExports(CheckModule, CheckService);
    expectModuleProvides(CheckModule, CheckService);
    expectModuleImports(
      CheckModule,
      ConfigurationModule,
      DeliveryModule,
      VocabularyModule,
    );
  });
});
