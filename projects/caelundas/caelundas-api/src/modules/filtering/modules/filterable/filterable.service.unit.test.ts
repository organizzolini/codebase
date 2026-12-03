import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "../../../tags/tags.service";

import { FilterableService } from "./filterable.service";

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

describe(FilterableService, () => {
  let service: FilterableService;

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(FilterableService, {
      providers: [
        TagsService,
        { provide: getEntityManagerToken(), useValue: { query } },
      ],
    }));
  });

  it("reads no flag when there is no filter to clean", async () => {
    await expect(service.sanitize(null)).resolves.toBeNull();
    await expect(service.sanitize(undefined)).resolves.toBeUndefined();
    expect(query).not.toHaveBeenCalled();
  });

  it("splits an any-of rule by branch after reading the tag graph", async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { branch_id: "transit", root_id: "root", tag_id: "transit" },
      { branch_id: "zodiac", root_id: "root", tag_id: "aries" },
    ]);

    const filter = await service.sanitize({
      combinator: "and",
      rules: [
        {
          operator: "is_any_of",
          path: ["tag:root"],
          values: ["transit", "aries"],
        },
      ],
    } as never);

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("drops silently what the flag keeps out of the filter", async () => {
    query.mockResolvedValue([{ id: "no-filter" }]);

    await expect(
      service.sanitize({
        combinator: "and",
        rules: [
          {
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["no-filter", "kept"],
          },
        ],
      } as never),
    ).resolves.toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [{ operator: "is_any_of", path: ["tag:root"], values: ["kept"] }],
    });
  });

  it("offers the filter facets of the roots the flag allows", () => {
    const facets = service.facets([
      row({ id: "body", name: "Body" }),
      row({ id: "hidden", is_filterable: false, name: "Hidden" }),
      row({
        depth: 1,
        id: "mars",
        name: "Mars",
        parent_id: "body",
        root_id: "body",
      }),
    ]);

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Body"]);
    expect(facets[0]?.operation).toBe("filter");
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Mars",
    ]);
  });
});
