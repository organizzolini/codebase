import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ATTRIBUTE_LEVEL_SQL } from "../../../../meanderaw-api.constants";

import { QueryLookupService } from "./query-lookup.service";

/** A lookup row: the required `rows` field. */
const ROW = {
  id: "r",
  is_filter_required: true,
  is_filterable: true,
  is_groupable: true,
  is_selectable: true,
  is_sortable: false,
  level: "attribute",
  parent_id: null,
  slug: "rows",
  value_type: "number",
};

describe(QueryLookupService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryLookupService, {
      providers: [{ provide: getDataSourceToken(), useValue: {} }],
    });

    expect(instance).toBeInstanceOf(QueryLookupService);
  });

  it("reads the named attributes, once each, and every required one", async () => {
    const query = vi.fn<(sql: string, parameters?: unknown[]) => object[]>(
      (sql) => (sql.includes("from attributes") ? [ROW] : []),
    );
    const runner = {
      commitTransaction: vi.fn<() => void>(),
      query,
      release: vi.fn<() => void>(),
      startTransaction: vi.fn<() => void>(),
    };
    const { instance } = await buildTestingModule(QueryLookupService, {
      providers: [
        {
          provide: getDataSourceToken(),
          useValue: {
            createQueryRunner: (): typeof runner => runner,
            options: { schema: "meanderaw", type: "postgres" },
          },
        },
      ],
    });
    const catalog = await instance.readAttributes([
      "rows",
      "rows",
      "bad\0slug",
    ]);

    expect(catalog.bySlug.get("rows")).toMatchObject({
      id: "r",
      isRequired: true,
      level: "attribute",
      parentId: null,
      valueType: "number",
    });
    expect(catalog.required.map(({ slug }) => slug)).toStrictEqual(["rows"]);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining(`${ATTRIBUTE_LEVEL_SQL} as level`),
      ["rows"],
    );
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining(
        "is_filter_required or slug = $1 or parent_id in (select id from attributes where value_type = 'category' and (slug = $1))\norder by id",
      ),
      ["rows"],
    );
  });
});
