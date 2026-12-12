import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ScoreWordlikenessModule } from "./score-wordlikeness.module";
import { ScoreWordlikenessService } from "./score-wordlikeness.service";

describe(ScoreWordlikenessModule, () => {
  it("exports the service", () => {
    expectModuleExports(ScoreWordlikenessModule, ScoreWordlikenessService);
  });
});
