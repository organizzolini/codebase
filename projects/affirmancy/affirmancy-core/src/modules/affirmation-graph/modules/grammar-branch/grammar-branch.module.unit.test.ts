import { describe, expect, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AFFIRMATION_RETRY_DELAY } from "../../affirmation-graph.constants";
import { sleep } from "../../affirmation-graph.utilities";

import { GrammarBranchModule } from "./grammar-branch.module";
import { GrammarBranchService } from "./grammar-branch.service";

describe(GrammarBranchModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(GrammarBranchModule, GrammarBranchService);
    expectModuleExports(GrammarBranchModule, GrammarBranchService);
  });

  it("provides the wait between attempts", () => {
    expect(
      Reflect.getMetadata("providers", GrammarBranchModule),
    ).toContainEqual({ provide: AFFIRMATION_RETRY_DELAY, useValue: sleep });
  });
});
