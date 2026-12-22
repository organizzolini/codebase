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
    namesBelowRoot: [fields.name],
    note: null,
    parentId: null,
    parentNames: [],
    pathBelowRoot: fields.name.toLowerCase(),
    rank: 0,
    rootId: fields.id,
    slug: fields.name.toLowerCase(),
    tagRank: `00000:${fields.name.toLowerCase()}`,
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

  it("makes a root and a facet value of a row, naming each by key", () => {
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
    expect(service.toFacetValue(mars, undefined)).toMatchObject({
      id: "body_planet_mars",
      name: "Planet Mars",
    });
  });

  it("names the other parents a tag sits under, in the order of their paths", () => {
    expect.hasAssertions();

    const tag = row({
      id: "t",
      name: "T",
      namesBelowRoot: ["A", "T"],
      parentId: "p1",
      pathBelowRoot: "a_t",
    });
    const parents = new Map([
      ["p1", ["A"]],
      ["p2", ["Z", "B"]],
      ["p3", ["M", "C"]],
    ]);

    expect(service.toFacetValue(tag, parents).parents).toStrictEqual([
      "C",
      "B",
    ]);
    // Whatever order the parents were read in.
    expect(
      service.toFacetValue(tag, new Map([...parents].toReversed())).parents,
    ).toStrictEqual(["C", "B"]);
    expect(service.toFacetValue(tag, undefined)).toMatchObject({
      names: ["A", "T"],
      parents: [],
      path: "a_t",
    });
  });
});
