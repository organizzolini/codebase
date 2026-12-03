import { describe, expect, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AFFIRMATION_RETRY_DELAY } from "./affirmation-graph.constants";
import { AffirmationGraphModule } from "./affirmation-graph.module";
import { AffirmationGraphService } from "./affirmation-graph.service";
import { sleep } from "./affirmation-graph.utilities";

describe(AffirmationGraphModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(AffirmationGraphModule, AffirmationGraphService);
    expectModuleExports(AffirmationGraphModule, AffirmationGraphService);
  });

  it("provides the wait between attempts", () => {
    expect(
      Reflect.getMetadata("providers", AffirmationGraphModule),
    ).toContainEqual({ provide: AFFIRMATION_RETRY_DELAY, useValue: sleep });
  });
});
