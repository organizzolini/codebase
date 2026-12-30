import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { AstrologyService } from "./astrology.service";

const moduleOptions = { mocks: [SubjectService] };

describe(AstrologyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AstrologyService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(AstrologyService);
  });
});
