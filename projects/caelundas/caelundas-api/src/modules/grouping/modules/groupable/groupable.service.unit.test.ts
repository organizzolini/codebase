import { describe, expect, it } from "vitest";

import { createTags } from "../../../../../testing/tag-index";

import { GroupableService } from "./groupable.service";

import type { TagSpec } from "../../../../../testing/tag-index";
import type { TagsService } from "../../../tags/tags.service";
import type { TagIndex } from "../../../tags/tags.types";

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
          { field: "tag:root", parent: "no-group" },
          { field: "tag:root", parent: "kept" },
        ],
        { field: "tag:root", parent: "no-group" },
      ),
    ).toStrictEqual({
      colorBy: null,
      levels: [{ field: "tag:root", parent: "kept" }],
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
});
