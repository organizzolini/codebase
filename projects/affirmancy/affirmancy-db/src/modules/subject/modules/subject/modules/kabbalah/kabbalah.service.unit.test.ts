import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../subject.service";

import { KabbalahService } from "./kabbalah.service";

const moduleOptions = { mocks: [SubjectService] };

describe(KabbalahService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      KabbalahService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(KabbalahService);
  });
});
