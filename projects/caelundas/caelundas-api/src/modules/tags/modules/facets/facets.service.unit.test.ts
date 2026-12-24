import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetsService } from "./facets.service";

import type { TagNode } from "../../tags.types";

/** A tag with the fields a test does not set left at their defaults. */
function node(
  fields: Partial<TagNode> & Pick<TagNode, "id" | "name">,
): TagNode {
  return {
    icon: null,
    isDefaultGroup: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    key: fields.id,
    label: fields.name,
    note: null,
    rank: 0,
    section: null,
    slug: fields.name.toLowerCase(),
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
      node({ id: "b", name: "B" }),
      node({ id: "c", name: "C", rank: 2 }),
      node({ id: "a", name: "A" }),
      node({ id: "d", name: "D", rank: 1 }),
    ]);

    expect(ranked.map(({ id }) => id)).toStrictEqual(["d", "c", "a", "b"]);
  });

  it("makes a field and a facet value of a tag, naming each by key", () => {
    expect.hasAssertions();

    const mars = node({
      icon: "orb",
      id: "0199b1a0-0000-7000-8000-000000000001",
      key: "body_mars",
      label: "Body Mars",
      name: "Mars",
      section: "Planets",
    });

    expect(service.toFacetRoot(mars)).toMatchObject({
      icon: "orb",
      id: "body_mars",
      name: "Mars",
      section: "Planets",
      values: [],
    });
    expect(service.toFacetValue(mars, 2)).toMatchObject({
      count: 2,
      id: "body_mars",
      name: "Body Mars",
      names: ["Mars"],
      section: "Planets",
    });
  });
});
