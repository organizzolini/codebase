import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Characteristic, Meander } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeanderAggregateService } from "../meander-aggregate/meander-aggregate.service";
import { MeanderSortService } from "../meander-sort/meander-sort.service";
import { SortDirection } from "../meander-sort/sort-direction.entities";

import { MeanderQueryService } from "./meander-query.service";

import type { CompiledMeanderFilter } from "../meander-filter/meander-filter.types";

describe(MeanderQueryService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeanderQueryService, {
      mocks: [MeanderAggregateService],
      providers: [
        GraphqlServerService,
        MeanderSortService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeanderQueryService);
  });

  it("decodes a matching cursor and refuses malformed or mismatched cursors", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeanderQueryService, {
      mocks: [MeanderAggregateService],
      providers: [
        GraphqlServerService,
        MeanderSortService,
        { provide: getRepositoryToken(Meander), useValue: {} },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });
    const graphqlServer = new GraphqlServerService();
    const cursor = graphqlServer.toCursor({
      code: "01",
      direction: SortDirection.DESC,
      field: "rows",
      filter: "hash1",
      value: 3,
    });

    expect(
      instance.decodeCursor(null, {
        direction: SortDirection.ASC,
        field: "code",
        filter: "none",
      }),
    ).toBeNull();
    expect(
      instance.decodeCursor(cursor, {
        direction: SortDirection.DESC,
        field: "rows",
        filter: "hash1",
      }),
    ).toStrictEqual({
      code: "01",
      direction: SortDirection.DESC,
      field: "rows",
      filter: "hash1",
      value: 3,
    });
    expect(() =>
      instance.decodeCursor("not-a-cursor", {
        direction: SortDirection.DESC,
        field: "rows",
        filter: "hash1",
      }),
    ).toThrow(/cursor is not valid/u);
    expect(() =>
      instance.decodeCursor(cursor, {
        direction: SortDirection.ASC,
        field: "rows",
        filter: "hash1",
      }),
    ).toThrow(/different sort/u);
    expect(() =>
      instance.decodeCursor(cursor, {
        direction: SortDirection.DESC,
        field: "rows",
        filter: "hash2",
      }),
    ).toThrow(/different filter/u);
  });

  it("counts from the aggregate tables when covered, and falls back to the meanders query", async () => {
    expect.hasAssertions();

    const where = vi.fn<(...conditions: unknown[]) => unknown>();
    const getRawOne = vi
      .fn<() => Promise<undefined | { total: string }>>()
      .mockResolvedValueOnce({ total: "7" })
      .mockResolvedValueOnce(undefined);
    const builder: Record<string, unknown> = {};

    Object.assign(builder, {
      getRawOne,
      select: vi.fn<() => unknown>().mockReturnValue(builder),
      where: where.mockReturnValue(builder),
    });

    const { instance, mock } = await buildTestingModule(MeanderQueryService, {
      mocks: [MeanderAggregateService],
      providers: [
        GraphqlServerService,
        MeanderSortService,
        {
          provide: getRepositoryToken(Meander),
          useValue: { createQueryBuilder: () => builder },
        },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });
    const filter = {
      catalog: new Map(),
      hash: "h",
      parameters: { filter0: 2 },
      tree: { combinator: "and", groups: [], rules: [] },
      where: '"meander"."rows" = :filter0',
    } satisfies CompiledMeanderFilter;

    mock(MeanderAggregateService).total.mockResolvedValueOnce(12);

    await expect(instance.count(null)).resolves.toBe(12);

    mock(MeanderAggregateService).total.mockResolvedValueOnce(null);

    await expect(instance.count(filter)).resolves.toBe(7);
    expect(where).toHaveBeenCalledExactlyOnceWith(
      filter.where,
      filter.parameters,
    );

    mock(MeanderAggregateService).total.mockResolvedValueOnce(null);

    await expect(instance.count(null)).resolves.toBe(0);
  });

  it("applies descending cursor bounds and compiled filters to the query", async () => {
    expect.hasAssertions();

    const andWhere = vi.fn<(...conditions: unknown[]) => unknown>();
    const builder: Record<string, unknown> = {};

    Object.assign(builder, {
      addOrderBy: vi.fn<() => unknown>().mockReturnValue(builder),
      andWhere: andWhere.mockReturnValue(builder),
      orderBy: vi.fn<() => unknown>().mockReturnValue(builder),
    });

    const { instance } = await buildTestingModule(MeanderQueryService, {
      mocks: [MeanderAggregateService],
      providers: [
        GraphqlServerService,
        MeanderSortService,
        {
          provide: getRepositoryToken(Meander),
          useValue: { createQueryBuilder: () => builder },
        },
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });
    const filter = {
      catalog: new Map(),
      hash: "h",
      parameters: { filter0: 2 },
      tree: { combinator: "and", groups: [], rules: [] },
      where: '"meander"."rows" = :filter0',
    } satisfies CompiledMeanderFilter;

    instance.buildQuery({
      cursor: {
        code: "01x02",
        direction: SortDirection.DESC,
        field: "rows",
        filter: "h",
        value: 4,
      },
      filter,
      orders: [
        {
          direction: SortDirection.DESC,
          target: { column: "rows", kind: "shape" },
        },
      ],
    });

    expect(andWhere.mock.calls).toStrictEqual([
      [
        "(meander.rows < :cursorValue OR (meander.rows = :cursorValue AND meander.code > :cursorCode))",
        { cursorCode: "01x02", cursorValue: 4 },
      ],
      [filter.where, filter.parameters],
    ]);
  });
});
