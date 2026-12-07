import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Tag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagMetadataService } from "./modules/tag-metadata/tag-metadata.service";
import { TagPathsService } from "./modules/tag-paths/tag-paths.service";
import { TagsService } from "./tags.service";

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService, {
      providers: [
        { provide: getRepositoryToken(Tag), useValue: {} },
        TagMetadataService,
        TagPathsService,
      ],
    });

    expect(instance).toBeInstanceOf(TagsService);
  });
});
