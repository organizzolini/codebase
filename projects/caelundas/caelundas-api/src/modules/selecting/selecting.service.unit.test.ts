import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "../tags/tags.service";

import { SelectingService } from "./selecting.service";

import type { FacetRow } from "../tags/tags.types";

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

describe(SelectingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SelectingService, {
      providers: [TagsService],
    });

    expect(instance).toBeInstanceOf(SelectingService);
  });

  it("offers the select facets of the tags the isSelectable flag allows, Element, Modality and Polarity inside Zodiac", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SelectingService, {
      providers: [TagsService],
    });
    const facets = instance.facets([
      row({ id: "sign", name: "Sign" }),
      row({ id: "hidden", is_selectable: false, name: "Hidden" }),
      ...["Element", "Zodiac", "Polarity"].map((name, index) =>
        row({
          depth: 1,
          id: name.toLowerCase(),
          name,
          parent_id: "sign",
          root_id: "sign",
          tag_rank: `0000${String(index)}:${name}`,
        }),
      ),
    ]);

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Sign"]);
    expect(facets[0]?.operation).toBe("select");
    expect(
      facets[0]?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });
});
