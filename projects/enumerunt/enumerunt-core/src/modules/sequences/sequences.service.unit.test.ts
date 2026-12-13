import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SequencesService } from "./sequences.service";

describe(SequencesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SequencesService);

    expect(instance).toBeInstanceOf(SequencesService);
  });
});
