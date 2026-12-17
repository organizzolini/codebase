import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetsService } from "./facets.service";

import type { FacetRow } from "../../tags.types";

/** A tag row with the fields a test does not set left at their defaults. */
function row(
  fields: Partial<FacetRow> & Pick<FacetRow, "id" | "name">,
): FacetRow {
  return {
    count: 0,
    depth: 0,
    icon: null,
    isDefaultGroup: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    key: fields.id,
    label: fields.name,
    note: null,
    parentId: null,
    parentPath: null,
    pathBelowRoot: fields.name,
    rank: 0,
    rootId: fields.id,
    slug: fields.name.toLowerCase(),
    tagRank: `00000:${fields.name}`,
    ...fields,
  };
}

describe(FacetsService, () => {
  const service = new FacetsService();

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FacetsService);

    expect(instance).toBeInstanceOf(FacetsService);
  });

  it("ranks roots by rank, those with none after, then by name", () => {
    expect.hasAssertions();

    const ranked = service.rankRoots([
      row({ id: "b", name: "B" }),
      row({ id: "c", name: "C", rank: 2 }),
      row({ id: "a", name: "A" }),
      row({ id: "d", name: "D", rank: 1 }),
    ]);

    expect(ranked.map(({ id }) => id)).toStrictEqual(["d", "c", "a", "b"]);
  });

  it("makes a root with no tags and a facet tag of a row, naming each by key", () => {
    expect.hasAssertions();

    const mars = row({
      icon: "orb",
      id: "0199b1a0-0000-7000-8000-000000000001",
      key: "body_planet_mars",
      label: "Planet Mars",
      name: "Mars",
    });

    expect(service.toFacetRoot(mars)).toMatchObject({
      icon: "orb",
      id: "body_planet_mars",
      values: [],
    });
    expect(service.toFacetTag(mars)).toStrictEqual({
      icon: "orb",
      id: "body_planet_mars",
      name: "Mars",
      slug: "mars",
    });
    expect(service.toFacetValue(mars, undefined)).toMatchObject({
      id: "body_planet_mars",
      label: "Planet Mars",
      name: "Mars",
    });
  });

  it("names the other parents a tag sits under, sorted", () => {
    expect.hasAssertions();

    const tag = row({
      id: "t",
      name: "T",
      parentId: "p1",
      pathBelowRoot: "A / T",
    });
    const parents = new Map([
      ["p1", "A"],
      ["p2", "B"],
      ["p3", "C"],
    ]);

    expect(service.toFacetValue(tag, parents).alsoUnder).toStrictEqual([
      "B",
      "C",
    ]);
    expect(service.toFacetValue(tag, undefined)).toMatchObject({
      alsoUnder: [],
      path: "A / T",
    });
  });
});
