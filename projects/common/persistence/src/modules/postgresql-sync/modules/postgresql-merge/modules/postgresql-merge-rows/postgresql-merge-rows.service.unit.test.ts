import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresMergeError } from "../../postgresql-merge.constants";
import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import { PostgresqlMergeRowsService } from "./postgresql-merge-rows.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeTable } from "../../postgresql-merge.types";
import type { PostgresMergeTableWork } from "./postgresql-merge-rows.types";

const ROW = { row: '{"id":"1"}' };

/** A table with a one-column primary key `id`, and `links`. */
function tableOf(links: PostgresMergeTable["links"]): PostgresMergeTable {
  return {
    columns: {
      all: ["id", "parent_id"],
      matchKey: ["id"],
      nullable: ["parent_id"],
      primary: ["id"],
    },
    links,
    map: undefined,
    name: '"s"."child"',
    table: "s.child",
  };
}

/** A source holding one row, and a target answering `answer` to every statement. */
function workOf(
  details: PostgresMergeTable,
  answer: unknown[],
): PostgresMergeTableWork {
  return {
    cursor: "merge_cursor_0",
    details,
    pageRows: 2,
    queries: {
      source: vi.fn<PostgresQuery>().mockResolvedValue([ROW]),
      target: vi.fn<PostgresQuery>().mockResolvedValue(answer),
    },
  };
}

describe(PostgresqlMergeRowsService, () => {
  let service: PostgresqlMergeRowsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlMergeRowsService,
      {
        providers: [PostgresqlMergeSqlService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlMergeRowsService, {
      providers: [PostgresqlMergeSqlService],
    });

    expect(instance).toBeInstanceOf(PostgresqlMergeRowsService);
  });

  it("counts the rows a page inserted and updated", async () => {
    expect.hasAssertions();

    const work = workOf(tableOf([]), [{ inserted: true }, { inserted: false }]);

    await expect(service.mergeRows(work)).resolves.toStrictEqual({
      inserted: 1,
      table: "s.child",
      updated: 1,
    });
  });

  it("refuses a page whose link has no parent row, naming the table, column and parent", async () => {
    expect.hasAssertions();

    const link = {
      column: "parent_id",
      deferred: false,
      map: "m",
      parent: "s.p",
    };
    const work = workOf(tableOf([link]), [{ value: "9" }]);

    await expect(service.mergeRows(work)).rejects.toThrow(PostgresMergeError);
    await expect(service.mergeRows(work)).rejects.toThrow(
      /s\.child.*parent_id.*s\.p/u,
    );
  });

  it("writes each level of a self-referencing table as its own page", async () => {
    expect.hasAssertions();

    const work = {
      ...workOf(tableOf([]), [{ inserted: true }]),
      pageRows: 4,
    };
    vi.mocked(work.queries.source).mockResolvedValue([
      { level: 0, row: '{"id":"1"}' },
      { level: 1, row: '{"id":"2"}' },
      { level: 1, row: '{"id":"3"}' },
    ]);

    await service.mergeRows(work);

    expect(
      vi.mocked(work.queries.target).mock.calls.map(([, values]) => values),
    ).toStrictEqual([['[{"id":"1"}]'], ['[{"id":"2"},{"id":"3"}]']]);
  });

  it("adds the rows a deferred write changed, not those an earlier write touched", async () => {
    expect.hasAssertions();

    const link = {
      column: "parent_id",
      deferred: true,
      map: "m",
      parent: "s.p",
    };
    const work = workOf(tableOf([link]), [
      { touched: false },
      { touched: true },
    ]);

    await expect(
      service.finishDeferred(work, {
        inserted: 2,
        table: "s.child",
        updated: 0,
      }),
    ).resolves.toStrictEqual({ inserted: 2, table: "s.child", updated: 1 });
  });

  it("writes nothing when the table has no deferred link", async () => {
    expect.hasAssertions();

    const work = workOf(tableOf([]), []);
    const result = { inserted: 2, table: "s.child", updated: 3 };

    await expect(service.finishDeferred(work, result)).resolves.toStrictEqual(
      result,
    );
    expect(work.queries.source).not.toHaveBeenCalled();
  });
});
