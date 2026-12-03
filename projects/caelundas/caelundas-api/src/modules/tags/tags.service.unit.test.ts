import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "./tags.service";

import type { FacetRow } from "./tags.types";

/** A facets row, the fields a test does not set left at their defaults. */
function row(
  fields: Partial<FacetRow> & Pick<FacetRow, "id" | "name">,
): FacetRow {
  return {
    count: 0,
    depth: 0,
    icon: null,
    is_default_group: true,
    is_filterable: true,
    is_groupable: true,
    is_selectable: true,
    is_sortable: true,
    note: null,
    parent_id: null,
    parent_path: null,
    path_below_root: "",
    rank: 0,
    root_id: fields.id,
    slug: fields.name.toLowerCase(),
    tag_rank: "",
    ...fields,
  };
}

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService);

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("assembles each root with the tags beneath it, in rank order", async () => {
    const { instance } = await buildTestingModule(TagsService);
    const facets = instance.toFacets([
      row({ id: "sign", name: "Sign" }),
      row({
        depth: 1,
        id: "taurus",
        name: "Taurus",
        parent_id: "sign",
        path_below_root: "Taurus",
        root_id: "sign",
        tag_rank: "00000:Sign / 00002:Taurus",
      }),
      row({
        depth: 1,
        id: "aries",
        name: "Aries",
        parent_id: "sign",
        path_below_root: "Aries",
        root_id: "sign",
        tag_rank: "00000:Sign / 00001:Aries",
      }),
    ]);

    expect(facets.map((facet) => facet.name)).toStrictEqual(["Sign"]);
    expect(facets[0]?.values.map((value) => value.path)).toStrictEqual([
      "Aries",
      "Taurus",
    ]);
  });

  it("pairs a tag with an operation and the facets nested beneath it", async () => {
    const { instance } = await buildTestingModule(TagsService);
    const element = instance.pair(
      { icon: null, id: "e", name: "Element", slug: "element" },
      "group",
    );
    const zodiac = instance.pair(
      { icon: null, id: "z", name: "Zodiac", slug: "zodiac" },
      "group",
      [element],
    );

    expect(zodiac.children).toStrictEqual([element]);
    expect(element.children).toStrictEqual([]);
    expect(zodiac.operation).toBe("group");
  });

  it("offers the roots a predicate keeps, ranked, and leaves a root without Zodiac as listed", async () => {
    const { instance } = await buildTestingModule(TagsService);
    const facets = instance.offer(
      [
        row({ id: "b", name: "Beta", rank: 2 }),
        row({ id: "a", name: "Alpha", rank: 1 }),
        row({ id: "c", is_sortable: false, name: "Gamma" }),
        row({
          depth: 1,
          id: "element",
          name: "Element",
          parent_id: "a",
          root_id: "a",
        }),
        row({ depth: 2, id: "deep", name: "Deep", root_id: "a" }),
      ],
      "sort",
      (candidate) => candidate.is_sortable,
    );

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual([
      "Alpha",
      "Beta",
    ]);
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Element",
    ]);
    expect(facets[0]?.operation).toBe("sort");
  });
});
