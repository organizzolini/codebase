import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Tag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildTagPathsService,
  TAG_PATHS_PROVIDERS,
} from "../../../../../testing/support/tag-paths";
import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { TagPathsService } from "../tag-paths/tag-paths.service";

import { TagMetadataService } from "./modules/tag-metadata/tag-metadata.service";
import { TagsService } from "./tags.service";

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService, {
      providers: [
        ...TAG_PATHS_PROVIDERS,
        { provide: getRepositoryToken(Tag), useValue: {} },
        TagMetadataService,
        TagPathsService,
      ],
    });

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("syncs rank, icon, and note onto a stored node", async () => {
    const stored = {
      icon: "old-icon",
      id: "asteroid-id",
      isDefaultGroup: false,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      name: "Asteroid",
      note: "old note",
      rank: 99,
      slug: "asteroid",
    };
    const root = { ...stored, id: "body-id", name: "Body", slug: "body" };
    const update = vi.fn<(id: string, fields: object) => void>();
    const { instance } = await buildTestingModule(TagsService, {
      providers: [
        ...TAG_PATHS_PROVIDERS,
        {
          provide: getRepositoryToken(Tag),
          useValue: {
            findDescendantsTree: vi
              .fn<() => Promise<object>>()
              .mockResolvedValue({
                ...root,
                children: [{ ...stored, children: [] }],
              }),
            findRoots: vi
              .fn<() => Promise<object[]>>()
              .mockResolvedValue([root]),
          },
        },
        TagMetadataService,
        TagPathsService,
      ],
    });
    const paths = buildTagPathsService();
    const { icon, note } = new TagMetadataService(
      new EphemerisConstantsService(),
    ).tagMetadata(["Body", "Asteroid"]);
    const manager = { getRepository: () => ({ update }) };

    await instance.resolve(manager as never, [["Body", "Asteroid"]]);

    expect(update).toHaveBeenCalledWith(
      "asteroid-id",
      expect.objectContaining({
        icon,
        note,
        rank: paths.tagRank(["Body", "Asteroid"]),
      }),
    );
  });
});
