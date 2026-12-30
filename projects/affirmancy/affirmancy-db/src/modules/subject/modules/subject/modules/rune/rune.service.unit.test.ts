import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { RuneService } from "./rune.service";

const moduleOptions = { mocks: [SubjectService] };

describe(RuneService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RuneService, moduleOptions);

    expect(instance).toBeInstanceOf(RuneService);
  });
});
