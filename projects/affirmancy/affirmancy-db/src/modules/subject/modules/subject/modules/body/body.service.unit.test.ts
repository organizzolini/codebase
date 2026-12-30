import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { BODY_REGION_SEEDS } from "./body-region.constants";
import { BodyService } from "./body.service";

const moduleOptions = { mocks: [SubjectService] };

describe(BodyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BodyService, moduleOptions);

    expect(instance).toBeInstanceOf(BodyService);
  });

  it("seeds one unique sign per region", () => {
    expect(new Set(BODY_REGION_SEEDS.map((seed) => seed.sign)).size).toBe(12);
    expect(BODY_REGION_SEEDS).toHaveLength(12);
  });
});
