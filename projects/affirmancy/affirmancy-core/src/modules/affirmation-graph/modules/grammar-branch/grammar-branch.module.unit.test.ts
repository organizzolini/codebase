import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GrammarBranchModule } from "./grammar-branch.module";
import { GrammarBranchService } from "./grammar-branch.service";

describe(GrammarBranchModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(GrammarBranchModule, GrammarBranchService);
    expectModuleExports(GrammarBranchModule, GrammarBranchService);
  });
});
