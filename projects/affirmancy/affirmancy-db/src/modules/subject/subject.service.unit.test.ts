import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "./subject.service";

describe(SubjectService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SubjectService);

    expect(instance).toBeInstanceOf(SubjectService);
  });
});
