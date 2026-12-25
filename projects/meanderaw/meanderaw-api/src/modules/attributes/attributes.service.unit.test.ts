import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "./attributes.service";

/** The latest snapshot, which `readAnalyticalSnapshot` reads. */
const snapshot = vi.fn<() => Promise<[{ snapshot: string }]>>();
/** The analytical statement, by its SQL. */
const statement = vi.fn<() => unknown[]>();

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
    ],
  });

  return instance;
};

/** A field with no values, no meander and no flag. */
const ROW = {
  count: null,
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
  numbers: null,
  options: null,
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
      providers: [{ provide: getDataSourceToken(), useValue: {} }],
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
          isDisabled: true,
          note: "",
          operators: [],
          parent: null,
          strips: [],
        },
      ],
    });
  });

  it("tells a field from its values, and offers the strips its flags set", async () => {
    expect.hasAssertions();

    const service = await build([
      {
        ...ROW,
        is_filterable: true,
        is_groupable: true,
        numbers: "2",
        options: "2",
      },
      { ...VALUE, count: "3", is_selectable: true, is_sortable: true },
    ]);
    const { attributes } = await service.findAll();

    expect(attributes).toMatchObject([
      {
        isDiscrete: true,
        isNumeric: true,
        operators: ["is"],
        strips: ["filter", "group"],
      },
      {
        count: 3,
        isDiscrete: false,
        isNumeric: false,
        operators: [],
        parent: "lone",
        strips: ["select", "sort"],
      },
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

  it("names what each row is under, and a parent only for a value", async () => {
    expect.hasAssertions();

    const service = await build([ROOT, ROW, VALUE]);
    const { attributes } = await service.findAll();

    expect(
      attributes.map(({ parent, parents }) => [parent, parents]),
    ).toStrictEqual([
      [null, []],
      [null, [{ order: 2, slug: "size" }]],
      ["lone", [{ order: 0, slug: "lone" }]],
    ]);
  });

  it("counts nothing under a root, and never disables it", async () => {
    expect.hasAssertions();

    const service = await build([ROOT]);

    await expect(service.findAll()).resolves.toMatchObject({
      attributes: [{ count: null, isDisabled: false }],
    });
  });

  it("calls only a field with options discrete", async () => {
    expect.hasAssertions();

    const service = await build([ROW, { ...ROW, options: "3" }, VALUE]);
    const { attributes } = await service.findAll();

    expect(attributes.map(({ isDiscrete }) => isDiscrete)).toStrictEqual([
      false,
      true,
      false,
    ]);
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
});
