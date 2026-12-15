import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { SimilarSensesModule } from "../../../compose-candidates/modules/similar-senses/similar-senses.module";

import { ProbePointsModule } from "./modules/probe-points/probe-points.module";
import { ReduceDomainModule } from "./reduce-domain.module";
import { ReduceDomainService } from "./reduce-domain.service";

describe(ReduceDomainModule, () => {
  it("imports the probe points and similar senses modules and exports the service", () => {
    expectModuleImports(
      ReduceDomainModule,
      ProbePointsModule,
      SimilarSensesModule,
    );
    expectModuleExports(ReduceDomainModule, ReduceDomainService);
  });
});
