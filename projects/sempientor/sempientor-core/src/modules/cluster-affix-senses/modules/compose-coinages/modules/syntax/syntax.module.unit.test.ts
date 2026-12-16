import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { MatchMorphemesModule } from "../../../../../similar-senses/modules/match-morphemes/match-morphemes.module";

import { ComposeCandidatesFromMatchesModule } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.module";
import { RankCandidatesModule } from "./modules/rank-candidates/rank-candidates.module";
import { SyntaxModule } from "./syntax.module";
import { SyntaxService } from "./syntax.service";

describe(SyntaxModule, () => {
  it("imports the matcher, the composer and the ranker and exports the service", () => {
    expectModuleImports(
      SyntaxModule,
      MatchMorphemesModule,
      ComposeCandidatesFromMatchesModule,
      RankCandidatesModule,
    );
    expectModuleExports(SyntaxModule, SyntaxService);
  });
});
