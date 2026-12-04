import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Tag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "./tags.service";

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService, {
      providers: [{ provide: getRepositoryToken(Tag), useValue: {} }],
    });

    expect(instance).toBeInstanceOf(TagsService);
  });
});
