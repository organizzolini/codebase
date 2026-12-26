import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Attribute } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ATTRIBUTE_PATHS_PROVIDERS } from "../../../../../testing/support/attribute-paths";
import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AttributePathsService } from "../attribute-paths/attribute-paths.service";

import { AttributesService } from "./attributes.service";
import { AttributeMetadataService } from "./modules/attribute-metadata/attribute-metadata.service";

describe(AttributesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [
        ...ATTRIBUTE_PATHS_PROVIDERS,
        { provide: getRepositoryToken(Attribute), useValue: {} },
        AttributePathsService,
      ],
    });

    expect(instance).toBeInstanceOf(AttributesService);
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
    const field = { ...stored, id: "body-id", name: "Body", slug: "body" };
    const root = { ...field, id: "root-body-id" };
    const update = vi.fn<(id: string, fields: object) => void>();
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [
        ...ATTRIBUTE_PATHS_PROVIDERS,
        {
          provide: getRepositoryToken(Attribute),
          useValue: {
            findConnectedComponents: vi
              .fn<() => Promise<object[]>>()
              .mockResolvedValue([
                {
                  edges: [
                    { source: root.id, target: field.id },
                    { source: field.id, target: stored.id },
                  ],
                  nodes: [root, field, stored],
                },
              ]),
          },
        },
        AttributePathsService,
      ],
    });
    const wanted = new AttributeMetadataService(
      new EphemerisConstantsService(),
    ).attributeFields(["Body", "Mars"]);
    const manager = { getRepository: () => ({ update }) };

    await instance.resolve(manager as never, [["Body", "Mars"]]);

    expect(update).toHaveBeenCalledWith("mars-id", wanted);
  });
});
