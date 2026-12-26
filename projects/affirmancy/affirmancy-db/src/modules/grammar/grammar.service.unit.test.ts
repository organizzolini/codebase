import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../subject/subject.service";

import { GrammarService } from "./grammar.service";

describe(GrammarService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GrammarService, {
      mocks: [DatabaseSeedingService],
      providers: [SubjectService],
    });

    expect(instance).toBeInstanceOf(GrammarService);
  });
});
