import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { ElementService } from "./element.service";

const moduleOptions = { mocks: [SubjectService] };

describe(ElementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ElementService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ElementService);
  });
});
