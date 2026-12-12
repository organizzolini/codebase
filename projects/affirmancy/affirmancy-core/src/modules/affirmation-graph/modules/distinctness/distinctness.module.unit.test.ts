import { describe, expect, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AFFIRMATION_RETRY_DELAY } from "../../affirmation-graph.constants";
import { sleep } from "../../affirmation-graph.utilities";

import { DistinctnessModule } from "./distinctness.module";
import { DistinctnessService } from "./distinctness.service";

describe(DistinctnessModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(DistinctnessModule, DistinctnessService);
    expectModuleExports(DistinctnessModule, DistinctnessService);
  });

  it("provides the wait between attempts", () => {
    expect(Reflect.getMetadata("providers", DistinctnessModule)).toContainEqual(
      { provide: AFFIRMATION_RETRY_DELAY, useValue: sleep },
    );
  });
});
