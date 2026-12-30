import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { CardService } from "./card.service";

const moduleOptions = { mocks: [SubjectService] };

describe(CardService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CardService, moduleOptions);

    expect(instance).toBeInstanceOf(CardService);
  });
});
