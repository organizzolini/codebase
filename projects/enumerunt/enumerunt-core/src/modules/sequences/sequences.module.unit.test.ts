import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SequencesModule } from "./sequences.module";
import { SequencesService } from "./sequences.service";

describe(SequencesModule, () => {
  it("compiles with its service and resolves it", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SequencesService, {
      imports: [SequencesModule],
    });

    expect(instance).toBeInstanceOf(SequencesService);
  });
});
