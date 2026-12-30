import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "./attributes.service";

/** The latest snapshot, which `AnalyticalIngestService.readSnapshot` reads. */
const snapshot = vi.fn<() => Promise<[{ snapshot: string }]>>();
/** The analytical statement, by its SQL. */
const statement = vi.fn<() => Promise<unknown[]> | unknown[]>();

/** Builds the service over a session answering the statement. */
const build = async (attributes: unknown[]): Promise<AttributesService> => {
  snapshot.mockReset();
  snapshot.mockResolvedValue([{ snapshot: "1" }]);
  statement.mockReset();
  statement.mockReturnValue(attributes);
  const runner = {
    commitTransaction: vi.fn<() => void>(),
    query: (sql: string): unknown =>
      sql.includes("from attributes as attribute") ? statement() : [],
    release: vi.fn<() => void>(),
    startTransaction: vi.fn<() => void>(),
  };
  const { instance } = await buildTestingModule(AttributesService, {
    providers: [
      {
        provide: getDataSourceToken(),
        useValue: {
          createQueryRunner: (): typeof runner => runner,
          options: { schema: "meanderaw", type: "postgres" },
          query: snapshot,
        },
      },
      AnalyticalAnswersService,
      AnalyticalIngestService,
    ],
  });

  return instance;
};

/** A field with no values, no meander and no flag. */
const ROW = {
  count: null,
  default_value: null,
  icon: null,
  is_filter_required: false,
  is_filterable: false,
  is_group_default: false,
  is_groupable: false,
  is_selectable: false,
  is_selected_default: false,
  is_sortable: false,
  is_sorted_default: false,
  level: "attribute",
  link: null,
  name: "Lone",
  note: null,
  parent_slug: "size",
  rank: 2,
  section: null,
  slug: "lone",
  value: null,
  value_type: "category",
};

/** A value of the field. */
const VALUE = {
  ...ROW,
  level: "value",
  parent_slug: "lone",
  rank: 0,
  value_type: null,
};

/** A root. */
const ROOT = {
  ...ROW,
  level: "root",
  parent_slug: null,
  value_type: null,
};

describe(AttributesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesService, {
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        AnalyticalAnswersService,
        AnalyticalIngestService,
      ],
    });

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("disables an attribute no meander holds, with an empty note", async () => {
    expect.hasAssertions();

    const service = await build([ROW]);

    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [
        {
          count: 0,
          defaultFilter: null,
          groupingSteps: [],
          implies: [],
          isDisabled: true,
          isGroupingRequired: false,
          note: "",
          operators: [],
        },
      ],
    });
  });

  it("answers each flag from its column", async () => {
    expect.hasAssertions();

    const service = await build([
      { ...ROW, is_filterable: true, is_groupable: true },
      { ...VALUE, count: "3", is_selectable: true, is_sortable: true },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes).toMatchObject([
      {
        isFilterable: true,
        isGroupable: true,
        isSelectable: false,
        isSortable: false,
        operators: ["is", "all-of", "any"],
      },
      {
        count: 3,
        isFilterable: false,
        isGroupable: false,
        isSelectable: true,
        isSortable: true,
        operators: [],
        parents: [{ slug: "lone" }],
      },
    ]);
  });

  it("calls a category multivalued, and nothing else", async () => {
    expect.hasAssertions();

    const service = await build([
      ROW,
      { ...ROW, value_type: "number" },
      VALUE,
      ROOT,
    ]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ isMultivalued }) => isMultivalued)).toStrictEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it("lists the operators of a number's comparisons, and none of a value", async () => {
    expect.hasAssertions();

    const service = await build([
      { ...ROW, is_filterable: true, value_type: "number" },
      { ...VALUE, is_filterable: true },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ operators }) => operators)).toStrictEqual([
      [
        "is",
        "between",
        "at-least",
        "at-most",
        "greater-than",
        "less-than",
        "any",
      ],
      [],
    ]);
  });

  it.each([
    ["the value of that number", 4, "4"],
    ["its first value where none stands for it", 9, "2"],
  ])("starts a required filter at %s", async (_case, number, start) => {
    expect.hasAssertions();

    const service = await build([
      { ...ROW, default_value: number, value_type: "number" },
      { ...VALUE, slug: "lone-2", value: 2 },
      { ...VALUE, slug: "lone-4", value: 4 },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ defaultFilter }) => defaultFilter)).toStrictEqual([
      { operator: "is", values: [start] },
      null,
      null,
    ]);
  });

  it("starts a required filter on a category at its first value's slug", async () => {
    expect.hasAssertions();

    const service = await build([
      { ...ROW, default_value: 1 },
      { ...VALUE, slug: "lone-a" },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes[0]?.defaultFilter).toStrictEqual({
      operator: "is",
      values: ["lone-a"],
    });
  });

  it("starts no filter on an attribute with a default and no value", async () => {
    expect.hasAssertions();

    const service = await build([{ ...ROW, default_value: 4 }]);

    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [{ defaultFilter: null }],
    });
  });

  it("places each value among its attribute's, from 1, in the answer's order", async () => {
    expect.hasAssertions();

    const service = await build([
      ROOT,
      ROW,
      { ...VALUE, slug: "a" },
      { ...VALUE, slug: "b" },
      { ...ROW, rank: 3, slug: "next" },
      { ...VALUE, parent_slug: "next", slug: "c" },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ parents }) => parents)).toStrictEqual([
      [],
      [{ order: 2, slug: "size" }],
      [{ order: 1, slug: "lone" }],
      [{ order: 2, slug: "lone" }],
      [{ order: 3, slug: "size" }],
      [{ order: 1, slug: "next" }],
    ]);
  });

  it("kinds an attribute by its column, and a value or a root not at all", async () => {
    expect.hasAssertions();

    const service = await build([
      ROW,
      { ...ROW, value_type: "number" },
      VALUE,
      ROOT,
    ]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ valueType }) => valueType)).toStrictEqual([
      "category",
      "number",
      null,
      null,
    ]);
  });

  it("counts nothing under a root, and never disables it", async () => {
    expect.hasAssertions();

    const service = await build([ROOT]);

    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [{ count: null, isDisabled: false }],
    });
  });

  it("counts again only once the snapshot changes", async () => {
    expect.hasAssertions();

    const service = await build([ROW]);
    const first = await service.findAll();

    await expect(service.findAll()).resolves.toBe(first);
    expect(statement).toHaveBeenCalledTimes(1);

    snapshot.mockResolvedValue([{ snapshot: "2" }]);
    statement.mockReturnValue([{ ...ROW, count: "5" }]);

    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [{ count: 5 }],
    });
    expect(statement).toHaveBeenCalledTimes(2);
  });

  it("builds once for requests that arrive together", async () => {
    expect.hasAssertions();

    const service = await build([ROW]);
    const [first, second] = await Promise.all([
      service.findAll(),
      service.findAll(),
    ]);

    expect(second).toBe(first);
    expect(statement).toHaveBeenCalledTimes(1);
  });

  it("keeps no build that failed", async () => {
    expect.hasAssertions();

    const service = await build([ROW]);
    statement.mockImplementationOnce(() => {
      throw new Error("lost");
    });

    await expect(service.findAll()).rejects.toThrow("lost");
    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [{ slug: "lone" }],
    });
  });

  it("keeps the second build when the first one fails", async () => {
    expect.hasAssertions();

    const service = await build([ROW]);
    let failFirst: (error: Error) => void = () => undefined;
    statement.mockReturnValueOnce(
      new Promise<unknown[]>((_resolve, reject) => {
        failFirst = reject;
      }),
    );
    const failing = service.findAll();
    await vi.waitFor(() => {
      expect(statement).toHaveBeenCalledTimes(1);
    });

    snapshot.mockResolvedValue([{ snapshot: "2" }]);
    const building = service.findAll();
    await vi.waitFor(() => {
      expect(snapshot).toHaveBeenCalledTimes(2);
    });
    failFirst(new Error("lost"));

    await expect(failing).rejects.toThrow("lost");
    const second = await building;
    await expect(service.findAll()).resolves.toBe(second);
    expect(statement).toHaveBeenCalledTimes(2);
  });
});
