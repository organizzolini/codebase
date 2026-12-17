import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GrammarService } from "./grammar.service";

describe(GrammarService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GrammarService);

    expect(instance).toBeInstanceOf(GrammarService);
  });
});
