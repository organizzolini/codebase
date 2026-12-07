import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { CodeService, DrawingService } from "@codebase/meanderaw-core";
import {
  Characteristic,
  Meander,
  MeanderCharacteristic,
} from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MAXIMUM_SORTS, meandersArgumentsSchema } from "./meanders.constants";
import { MeanderEntity } from "./meanders.entities";
import { MeandersService } from "./meanders.service";
import { MeanderAggregateService } from "./modules/aggregates/meander-aggregate.service";
import { MeanderCharacteristicValueEntity } from "./modules/characteristics/meander-characteristic-value.entities";
import { MeanderFilterService } from "./modules/filters/meander-filter.service";
import { MeanderSortInput } from "./modules/sorting/meander-sort.entities";
import { SortDirection } from "./modules/sorting/sort-direction.entities";

/** Builds the service over repositories that are never reached. */
async function buildService(): Promise<MeandersService> {
  const { instance } = await buildTestingModule(MeandersService, {
    mocks: [
      CodeService,
      DrawingService,
      MeanderAggregateService,
      MeanderFilterService,
    ],
    providers: [
      GraphqlServerService,
      { provide: getRepositoryToken(Meander), useValue: {} },
      { provide: getRepositoryToken(Characteristic), useValue: {} },
      { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
    ],
  });

  return instance;
}

describe(MeandersService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeandersService);
  });

  it("refuses a page size past the maximum before it reads anything", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await expect(service.find({ first: 1000 })).rejects.toThrow(
      /too big|<=200|200/i,
    );
  });

  it("draws a meander by rendering its parsed Code", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });
    const parsed = { columns: 2, digits: "01", repeats: 1, rows: 1 };
    mock(CodeService).parse.mockReturnValue(parsed);
    mock(DrawingService).render.mockReturnValue("<svg/>");

    expect(
      instance.draw(
        Object.assign(new MeanderEntity(), {
          code: "01",
          columns: 2,
          id: "i",
          isHardcoded: true,
          lattice: "0",
          repeats: 1,
          rows: 1,
          symmetricalCodes: [],
        }),
      ),
    ).toBe("<svg/>");
    expect(mock(CodeService).parse).toHaveBeenCalledWith("01", 1, 2);
    expect(mock(DrawingService).render).toHaveBeenCalledWith(parsed);
  });

  it("finds the values every meander holds in two reads, in the order of the ids", async () => {
    expect.hasAssertions();

    const catalogFind = vi.fn().mockResolvedValue([
      { id: 1, isPattern: true, key: "isChain", name: "Chain" },
      { id: 2, isPattern: false, key: "junctionCount", name: "Junctions" },
    ]);
    const bridgeFind = vi.fn().mockResolvedValue([
      { characteristicId: 2, meanderId: "b", value: 3 },
      { characteristicId: 1, meanderId: "a", value: 1 },
      { characteristicId: 2, meanderId: "a", value: 2 },
    ]);
    const { instance } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        {
          provide: getRepositoryToken(Characteristic),
          useValue: { find: catalogFind },
        },
        {
          provide: getRepositoryToken(MeanderCharacteristic),
          useValue: { find: bridgeFind },
        },
      ],
    });

    const values = await instance.findCharacteristicsFor(["a", "b", "c"]);

    expect(values).toStrictEqual([
      [
        Object.assign(new MeanderCharacteristicValueEntity(), {
          isPattern: true,
          key: "isChain",
          name: "Chain",
          value: 1,
        }),
        Object.assign(new MeanderCharacteristicValueEntity(), {
          isPattern: false,
          key: "junctionCount",
          name: "Junctions",
          value: 2,
        }),
      ],
      [
        Object.assign(new MeanderCharacteristicValueEntity(), {
          isPattern: false,
          key: "junctionCount",
          name: "Junctions",
          value: 3,
        }),
      ],
      [],
    ]);
    expect(catalogFind).toHaveBeenCalledTimes(1);
    expect(bridgeFind).toHaveBeenCalledTimes(1);
  });

  it("draws the tile repeated as many times as asked, and refuses a count out of range", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });
    const parsed = { columns: 2, digits: "01", repeats: 1, rows: 1 };
    mock(CodeService).parse.mockReturnValue(parsed);
    mock(DrawingService).render.mockReturnValue("<svg/>");
    const meander = Object.assign(new MeanderEntity(), {
      code: "01",
      columns: 2,
      id: "i",
      isHardcoded: true,
      lattice: "0",
      repeats: 1,
      rows: 1,
      symmetricalCodes: [],
    });

    instance.draw(meander, 6);

    expect(mock(DrawingService).render).toHaveBeenCalledWith({
      ...parsed,
      repeats: 6,
    });
    expect(() => instance.draw(meander, 0)).toThrow(/from 1 to 24/u);
    expect(() => instance.draw(meander, 25)).toThrow(/from 1 to 24/u);
    expect(() => instance.draw(meander, 1.5)).toThrow(/from 1 to 24/u);
  });

  it("refuses an offset below 0 before it reads anything", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await expect(service.find({ offset: -1 })).rejects.toThrow(/offset|>=0/i);
  });

  it("skips the offset before the page, and reports a page before it", async () => {
    expect.hasAssertions();

    const offset = vi.fn<(skip: number) => unknown>();
    const limit = vi.fn<(take: number) => unknown>();
    const builder: Record<string, unknown> = {};

    Object.assign(builder, {
      addOrderBy: vi.fn<() => unknown>().mockReturnValue(builder),
      getRawAndEntities: vi
        .fn<() => Promise<unknown>>()
        .mockResolvedValue({ entities: [], raw: [] }),
      limit: limit.mockReturnValue(builder),
      offset: offset.mockReturnValue(builder),
      orderBy: vi.fn<() => unknown>().mockReturnValue(builder),
    });

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(Meander),
          useValue: { createQueryBuilder: () => builder },
        },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });

    mock(MeanderAggregateService).total.mockResolvedValue(0);

    const skipped = await instance.find({ first: 24, offset: 48 });
    const first = await instance.find({ first: 24 });

    expect(offset).toHaveBeenNthCalledWith(1, 48);
    expect(offset).toHaveBeenNthCalledWith(2, 0);
    expect(limit).toHaveBeenCalledWith(25);
    expect(skipped.pageInfo.hasPreviousPage).toBe(true);
    expect(first.pageInfo.hasPreviousPage).toBe(false);
  });

  it("takes as many sorts as four group levels and four sorts of a gallery need", () => {
    expect.hasAssertions();

    const sort = (
      count: number,
    ): { direction: SortDirection; field: string }[] =>
      Array.from({ length: count }, () => ({
        direction: SortDirection.ASC,
        field: "rows",
      }));

    expect(MAXIMUM_SORTS).toBe(8);
    expect(meandersArgumentsSchema.safeParse({ sort: sort(8) }).success).toBe(
      true,
    );
    expect(meandersArgumentsSchema.safeParse({ sort: sort(9) }).success).toBe(
      false,
    );
  });

  it("refuses more sorts than the maximum before it reads anything", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await expect(
      service.find({
        sort: Array.from({ length: 9 }, () =>
          Object.assign(new MeanderSortInput(), {
            direction: SortDirection.ASC,
            field: "rows",
          }),
        ),
      }),
    ).rejects.toThrow(/too big|<=8|8 element/i);
  });

  it("refuses a cursor with several sorts, which need an offset", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await expect(
      service.find({
        after: "c",
        sort: [
          Object.assign(new MeanderSortInput(), {
            direction: SortDirection.ASC,
            field: "rows",
          }),
          Object.assign(new MeanderSortInput(), {
            direction: SortDirection.DESC,
            field: "columns",
          }),
        ],
      }),
    ).rejects.toThrow(/offset/i);
  });

  it("orders by every sort in turn, then by Code, a characteristic through its own join", async () => {
    expect.hasAssertions();

    const orderBy = vi.fn<(column: string, direction: string) => unknown>();
    const addOrderBy = vi.fn<(column: string, direction: string) => unknown>();
    const leftJoin = vi.fn<(...joined: unknown[]) => unknown>();
    const builder: Record<string, unknown> = {};

    Object.assign(builder, {
      addOrderBy: addOrderBy.mockReturnValue(builder),
      addSelect: vi.fn<() => unknown>().mockReturnValue(builder),
      getRawAndEntities: vi
        .fn<() => Promise<unknown>>()
        .mockResolvedValue({ entities: [], raw: [] }),
      leftJoin: leftJoin.mockReturnValue(builder),
      limit: vi.fn<() => unknown>().mockReturnValue(builder),
      offset: vi.fn<() => unknown>().mockReturnValue(builder),
      orderBy: orderBy.mockReturnValue(builder),
    });

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(Meander),
          useValue: { createQueryBuilder: () => builder },
        },
        {
          provide: getRepositoryToken(Characteristic),
          useValue: {
            findOneBy: vi
              .fn<() => Promise<unknown>>()
              .mockResolvedValue({ id: 7 }),
          },
        },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });

    mock(MeanderAggregateService).total.mockResolvedValue(0);

    await instance.find({
      sort: [
        Object.assign(new MeanderSortInput(), {
          direction: SortDirection.DESC,
          field: "rows",
        }),
        Object.assign(new MeanderSortInput(), {
          direction: SortDirection.ASC,
          field: "junctionCount",
        }),
      ],
    });

    expect(orderBy).toHaveBeenCalledExactlyOnceWith("meander.rows", "DESC");
    expect(addOrderBy.mock.calls).toStrictEqual([
      ["COALESCE(bridge1.value, 0)", "ASC"],
      ["meander.code", "ASC"],
    ]);
    expect(leftJoin).toHaveBeenCalledExactlyOnceWith(
      MeanderCharacteristic,
      "bridge1",
      "bridge1.characteristicId = :characteristicId1 AND bridge1.meanderId = meander.id",
      { characteristicId1: 7 },
    );
  });

  it.each([
    [
      "a shape field, then the Code of the tie",
      "rows",
      "(meander.rows > :cursorValue OR (meander.rows = :cursorValue AND meander.code > :cursorCode))",
    ],
    ["the Code itself, alone", "code", "meander.code > :cursorCode"],
  ])("keeps the rows after a cursor by %s", async (_name, field, condition) => {
    expect.hasAssertions();

    const andWhere = vi.fn<(...conditions: unknown[]) => unknown>();
    const builder: Record<string, unknown> = {};

    Object.assign(builder, {
      addOrderBy: vi.fn<() => unknown>().mockReturnValue(builder),
      andWhere: andWhere.mockReturnValue(builder),
      getRawAndEntities: vi
        .fn<() => Promise<unknown>>()
        .mockResolvedValue({ entities: [], raw: [] }),
      limit: vi.fn<() => unknown>().mockReturnValue(builder),
      offset: vi.fn<() => unknown>().mockReturnValue(builder),
      orderBy: vi.fn<() => unknown>().mockReturnValue(builder),
    });

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [
        CodeService,
        DrawingService,
        MeanderAggregateService,
        MeanderFilterService,
      ],
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(Meander),
          useValue: { createQueryBuilder: () => builder },
        },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
        { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
      ],
    });

    mock(MeanderAggregateService).total.mockResolvedValue(0);

    const after = new GraphqlServerService().toCursor({
      code: "01x01y3",
      direction: SortDirection.ASC,
      field,
      filter: "none",
      value: 2,
    });

    await instance.find({
      after,
      sort: [
        Object.assign(new MeanderSortInput(), {
          direction: SortDirection.ASC,
          field,
        }),
      ],
    });

    expect(andWhere).toHaveBeenCalledExactlyOnceWith(condition, {
      cursorCode: "01x01y3",
      cursorValue: 2,
    });
  });
});
