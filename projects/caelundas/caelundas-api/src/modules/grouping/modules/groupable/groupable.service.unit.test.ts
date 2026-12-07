import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { createTags } from "../../../../../testing/tag-index";
import { EventGroupLevelEntity } from "../../event-group-level.entities";

import { GroupableService } from "./groupable.service";

import type { TagSpec } from "../../../../../testing/tag-index";
import type { TagsService } from "../../../tags/tags.service";
import type { TagIndex } from "../../../tags/tags.types";

const BLOCKED = new Set(["header"]);
const NO_GROUP: TagSpec = {
  flags: { isGroupable: false },
  id: "no-group",
  name: "Hidden",
};

/** The service over a graph of the given roots. */
async function build(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: GroupableService; tags: TagsService }> {
  const { index, service: tags } = await createTags(roots);

  return { index, service: new GroupableService(tags), tags };
}

describe(GroupableService, () => {
  it("reads no flag when there is nothing to clean", async () => {
    expect.hasAssertions();

    const { index, service } = await build([]);

    expect(service.sanitize(index, undefined)).toStrictEqual({
      colorBy: null,
      levels: undefined,
    });
    expect(service.sanitize(index, null, null)).toStrictEqual({
      colorBy: null,
      levels: null,
    });
  });

  it("drops silently what the flag keeps out of the levels and the color", async () => {
    expect.hasAssertions();

    const { index, service } = await build([
      NO_GROUP,
      { id: "kept", name: "Kept" },
    ]);

    expect(
      service.sanitize(
        index,
        [
          Object.assign(new EventGroupLevelEntity(), {
            field: "tag:root",
            parent: "no-group",
          }),
          Object.assign(new EventGroupLevelEntity(), {
            field: "tag:root",
            parent: "kept",
          }),
        ],
        Object.assign(new EventGroupLevelEntity(), {
          field: "tag:root",
          parent: "no-group",
        }),
      ),
    ).toStrictEqual({
      colorBy: null,
      levels: [
        Object.assign(new EventGroupLevelEntity(), {
          field: "tag:root",
          parent: "kept",
        }),
      ],
    });
  });

  it("offers the group facets of the roots the flag allows, Element, Modality and Polarity inside Zodiac", async () => {
    expect.hasAssertions();

    const { index, service, tags } = await build([
      { id: "sign", name: "Sign" },
      NO_GROUP,
      {
        children: [
          { id: "element", name: "Element", rank: 1 },
          { id: "zodiac", name: "Zodiac", rank: 2 },
          { id: "polarity", name: "Polarity", rank: 3 },
        ],
        id: "astro",
        name: "Astro",
        rank: 1,
      },
    ]);
    const facets = service.facets(tags.toFacetRows(index));
    const astro = facets.find((facet) => facet.tag.name === "Astro");

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual([
      "Astro",
      "Sign",
    ]);
    expect(astro?.children.map((child) => child.tag.name)).toStrictEqual([
      "Zodiac",
    ]);
    expect(
      astro?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });

  it("offers as default only the roots a default grouping uses", async () => {
    expect.hasAssertions();

    const { index, service, tags } = await build([
      { id: "planet", name: "Planet" },
      { flags: { isDefaultGroup: false }, id: "body", name: "Body" },
    ]);
    const facets = service.defaultFacets(tags.toFacetRows(index));

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Planet"]);
  });

  describe("level filtering", () => {
    const service = new GroupableService(createMock<TagsService>());

    describe("keepLevel", () => {
      it("drops a level whose parent or root is blocked", () => {
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), {
              field: "tag:root",
              parent: "header",
            }),
            BLOCKED,
          ),
        ).toBeUndefined();
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), { field: "tag:header" }),
            BLOCKED,
          ),
        ).toBeUndefined();
        expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      });

      it("drops a blocked tag from a level's picks, and the level when none is left", () => {
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), {
              field: "tag:root",
              tags: ["header", "leaf"],
            }),
            BLOCKED,
          ),
        ).toStrictEqual(
          Object.assign(new EventGroupLevelEntity(), {
            field: "tag:root",
            tags: ["leaf"],
          }),
        );
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), {
              field: "tag:root",
              tags: ["header"],
            }),
            BLOCKED,
          ),
        ).toBeUndefined();
      });

      it("keeps explicitly groupable children of a blocked root", () => {
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), {
              field: "tag:header",
              tags: ["header", "leaf"],
            }),
            BLOCKED,
          ),
        ).toStrictEqual(
          Object.assign(new EventGroupLevelEntity(), {
            field: "tag:header",
            tags: ["leaf"],
          }),
        );
      });

      it("keeps a level that names no blocked tag, and a calendar field", () => {
        const level = Object.assign(new EventGroupLevelEntity(), {
          field: "tag:root",
          parent: "leaf",
        });

        expect(service.keepLevel(level, BLOCKED)).toBe(level);
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), { field: "day" }),
            BLOCKED,
          ),
        ).toStrictEqual(
          Object.assign(new EventGroupLevelEntity(), {
            field: "day",
          }),
        );
      });
    });

    describe("sanitizeLevels", () => {
      it("drops the levels that name a blocked tag and keeps the others in order", () => {
        expect(
          service.sanitizeLevels(
            [
              Object.assign(new EventGroupLevelEntity(), { field: "day" }),
              Object.assign(new EventGroupLevelEntity(), {
                field: "tag:root",
                parent: "header",
              }),
              Object.assign(new EventGroupLevelEntity(), { field: "tag:root" }),
            ],
            BLOCKED,
          ),
        ).toStrictEqual([
          Object.assign(new EventGroupLevelEntity(), { field: "day" }),
          Object.assign(new EventGroupLevelEntity(), { field: "tag:root" }),
        ]);
      });

      it("passes none, or nothing blocked, through", () => {
        expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
        expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
        expect(
          service.sanitizeLevels(
            [Object.assign(new EventGroupLevelEntity(), { field: "day" })],
            new Set(),
          ),
        ).toStrictEqual([
          Object.assign(new EventGroupLevelEntity(), { field: "day" }),
        ]);
      });
    });

    describe("optional parts", () => {
      it("keeps a level's depth and parent when they are set", () => {
        expect(
          service.keepLevel(
            Object.assign(new EventGroupLevelEntity(), {
              depth: 2,
              field: "tag:root",
              parent: "leaf",
              tags: ["leaf"],
            }),
            BLOCKED,
          ),
        ).toStrictEqual(
          Object.assign(new EventGroupLevelEntity(), {
            depth: 2,
            field: "tag:root",
            parent: "leaf",
            tags: ["leaf"],
          }),
        );
      });
    });
  });
});
