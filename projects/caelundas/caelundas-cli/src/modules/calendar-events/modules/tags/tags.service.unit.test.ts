import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Tag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TAG_PATHS_PROVIDERS } from "../../../../../testing/support/tag-paths";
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
        TagPathsService,
      ],
    });

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("syncs rank, section, icon, and note onto a stored node", async () => {
    const stored = {
      icon: "old-icon",
      id: "mars-id",
      isDefaultGroup: false,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      name: "Mars",
      note: "old note",
      rank: 99,
      section: null,
      slug: "mars",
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
        TagPathsService,
      ],
    });
    const wanted = new TagMetadataService(
      new EphemerisConstantsService(),
    ).tagFields(["Body", "Mars"]);
    const manager = { getRepository: () => ({ update }) };

    await instance.resolve(manager as never, [["Body", "Mars"]]);

    expect(update).toHaveBeenCalledWith("mars-id", wanted);
  });
});
