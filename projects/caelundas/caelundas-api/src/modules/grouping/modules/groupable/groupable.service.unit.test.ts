import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "../../../tags/tags.service";

import { GroupableService } from "./groupable.service";

import type { FacetRow } from "../../../tags/tags.types";

const query = vi.fn<(sql: string) => Promise<unknown[]>>();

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

describe(GroupableService, () => {
  let service: GroupableService;

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(GroupableService, {
      providers: [
        TagsService,
        { provide: getEntityManagerToken(), useValue: { query } },
      ],
    }));
  });

  it("reads no flag when there is nothing to clean", async () => {
    await expect(service.sanitize(undefined)).resolves.toStrictEqual({
      colorBy: null,
      levels: undefined,
    });
    await expect(service.sanitize(null, null)).resolves.toStrictEqual({
      colorBy: null,
      levels: null,
    });
    expect(query).not.toHaveBeenCalled();
  });

  it("drops silently what the flag keeps out of the levels and the color", async () => {
    query.mockResolvedValue([{ id: "no-group" }]);

    await expect(
      service.sanitize(
        [
          { field: "tag:root", parent: "no-group" },
          { field: "tag:root", parent: "kept" },
        ],
        { field: "tag:root", parent: "no-group" },
      ),
    ).resolves.toStrictEqual({
      colorBy: null,
      levels: [{ field: "tag:root", parent: "kept" }],
    });
  });

  it("offers the group facets of the roots the flag allows, Element, Modality and Polarity inside Zodiac", () => {
    const facets = service.facets([
      row({ id: "sign", name: "Sign" }),
      row({ id: "hidden", is_groupable: false, name: "Hidden" }),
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
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Zodiac",
    ]);
    expect(
      facets[0]?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });

  it("offers as default only the roots a default grouping uses", () => {
    const facets = service.defaultFacets([
      row({ id: "planet", name: "Planet" }),
      row({ id: "body", is_default_group: false, name: "Body" }),
    ]);

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Planet"]);
  });
});
