import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";

import { GroupableService } from "./groupable.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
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
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupableService, {
      mocks: [TagsService],
    });

    expect(instance).toBeInstanceOf(GroupableService);
  });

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

  it("drops silently what the flag keeps out of the levels and the color, translating keys to ids", async () => {
    expect.hasAssertions();

    const rootId = "0199b1a0-0000-7000-8000-000000000010";
    const keptId = "0199b1a0-0000-7000-8000-000000000011";
    const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
    const { index, service } = await build([
      {
        flags: { isGroupable: false },
        id: hiddenId,
        key: "no-group",
        name: "Hidden",
      },
      {
        children: [{ id: keptId, key: "root_kept", name: "Kept" }],
        id: rootId,
        key: "root",
        name: "Root",
      },
    ]);

    expect(
      service.sanitize(
        index,
        [
          { field: "tag:root", parent: "no-group" },
          { field: "tag:root", parent: "root_kept" },
          { depth: 2, field: "tag:*" },
          { field: "day" },
          {
            field: "tag:root",
            tags: ["no-group", "root_kept", "sign_zodiac_nowhere"],
          },
        ],
        { field: "tag:root", parent: "no-group" },
      ),
    ).toStrictEqual({
      colorBy: null,
      levels: [
        { field: `tag:${rootId}`, parent: keptId },
        { depth: 2, field: "tag:*" },
        { field: "day" },
        { field: `tag:${rootId}`, tags: [keptId, ""] },
      ],
    });
    expect(
      service.sanitize(index, null, {
        field: "tag:root",
        parent: "root_kept",
      }),
    ).toStrictEqual({
      colorBy: { field: `tag:${rootId}`, parent: keptId },
      levels: null,
    });
  });

  it("offers the group facets of the roots the flag allows, with offered nested children from the tag graph", async () => {
    expect.hasAssertions();

    const { index, service, tags } = await build([
      { id: "sign", name: "Sign" },
      NO_GROUP,
      {
        children: [
          {
            children: [
              { id: "element", name: "Element", rank: 1 },
              { id: "polarity", name: "Polarity", rank: 2 },
            ],
            id: "zodiac",
            name: "Zodiac",
            rank: 1,
          },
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
          service.keepLevel({ field: "tag:root", parent: "header" }, BLOCKED),
        ).toBeUndefined();
        expect(
          service.keepLevel({ field: "tag:header" }, BLOCKED),
        ).toBeUndefined();
        expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      });

      it("drops a blocked tag from a level's picks, and the level when none is left", () => {
        expect(
          service.keepLevel(
            { field: "tag:root", tags: ["header", "leaf"] },
            BLOCKED,
          ),
        ).toStrictEqual({ field: "tag:root", tags: ["leaf"] });
        expect(
          service.keepLevel({ field: "tag:root", tags: ["header"] }, BLOCKED),
        ).toBeUndefined();
      });

      it("keeps explicitly groupable children of a blocked root", () => {
        expect(
          service.keepLevel(
            { field: "tag:header", tags: ["header", "leaf"] },
            BLOCKED,
          ),
        ).toStrictEqual({ field: "tag:header", tags: ["leaf"] });
      });

      it("keeps a level that names no blocked tag, and a calendar field", () => {
        const level = { field: "tag:root", parent: "leaf" };

        expect(service.keepLevel(level, BLOCKED)).toBe(level);
        expect(service.keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
          field: "day",
        });
      });
    });

    describe("sanitizeLevels", () => {
      it("drops the levels that name a blocked tag and keeps the others in order", () => {
        expect(
          service.sanitizeLevels(
            [
              { field: "day" },
              { field: "tag:root", parent: "header" },
              { field: "tag:root" },
            ],
            BLOCKED,
          ),
        ).toStrictEqual([{ field: "day" }, { field: "tag:root" }]);
      });

      it("passes none, or nothing blocked, through", () => {
        expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
        expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
        expect(
          service.sanitizeLevels([{ field: "day" }], new Set()),
        ).toStrictEqual([{ field: "day" }]);
      });
    });

    describe("optional parts", () => {
      it("keeps a level's depth and parent when they are set", () => {
        expect(
          service.keepLevel(
            { depth: 2, field: "tag:root", parent: "leaf", tags: ["leaf"] },
            BLOCKED,
          ),
        ).toStrictEqual({
          depth: 2,
          field: "tag:root",
          parent: "leaf",
          tags: ["leaf"],
        });
      });
    });
  });
});
