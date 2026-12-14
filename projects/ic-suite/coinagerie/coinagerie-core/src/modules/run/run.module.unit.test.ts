import { ConfigurationModule } from "@coinagerie/input";
import {
  ComparisonModule,
  DeliveryModule,
  JsonModule,
  MarkdownModule,
} from "@coinagerie/output";
import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { VocabularyModule } from "../vocabulary/vocabulary.module";

import { CheckService } from "./check.service";
import { RunModule } from "./run.module";
import { RunService } from "./run.service";

describe(RunModule, () => {
  it("exports and provides CheckService and RunService", () => {
    expectModuleExports(RunModule, CheckService, RunService);
    expectModuleProvides(RunModule, CheckService, RunService);
    expectModuleImports(
      RunModule,
      ComparisonModule,
      ConfigurationModule,
      DeliveryModule,
      JsonModule,
      MarkdownModule,
      VocabularyModule,
    );
  });
});
