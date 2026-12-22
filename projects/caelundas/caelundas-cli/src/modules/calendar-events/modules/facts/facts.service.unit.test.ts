import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  Filter,
  Group,
  Measure,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FactsService } from "./facts.service";

import type { Provider } from "@nestjs/common";
import type { Repository } from "typeorm";

/** A call a query builder received: its method and arguments. */
type Call = readonly [string, readonly unknown[]];

/** The repositories the service uses, each of whose query builders records its calls. */
function build(measures: Measure[]): { calls: Call[]; providers: Provider[] } {
  const calls: Call[] = [];
  const repository = <Entity extends object>(
    entity: new () => Entity,
    extra: Partial<Repository<Entity>> = {},
  ): Provider => ({
    provide: getRepositoryToken(entity),
    useValue: createMock<Repository<Entity>>({
      createQueryBuilder: vi
        .fn<Repository<Entity>["createQueryBuilder"]>()
        .mockReturnValue(recordBuilder(calls, measures) as never),
      ...extra,
    }),
  });

  return {
    calls,
    providers: [
      repository(CalendarEvent),
      repository(CalendarEventTag),
      repository(Filter),
      repository(Group, {
        findOneByOrFail: vi
          .fn<Repository<Group>["findOneByOrFail"]>()
          .mockResolvedValueOnce(Object.assign(new Group(), { id: "day" }))
          .mockResolvedValueOnce(Object.assign(new Group(), { id: "tag" })),
      }),
      repository(Measure),
      repository(CalendarEventFact),
    ],
  };
}

/** A query builder that answers every chained call with itself and records it. */
function recordBuilder(calls: Call[], measures: Measure[]): unknown {
  const builder: unknown = new Proxy(
    {},
    {
      get: (_target, method: string) => {
        if (method === "getMany")
          return vi.fn<() => Promise<Measure[]>>().mockResolvedValue(measures);
        if (method === "getQuery") return () => "sql";
        if (method === "getParameters") return () => ({});
        if (method === "then") return undefined;

        return (...args: unknown[]) => {
          calls.push([method, args]);

          return method === "execute" ? Promise.resolve() : builder;
        };
      },
    },
  );

  return builder;
}

describe(FactsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FactsService, {
      providers: build([]).providers,
    });

    expect(instance).toBeInstanceOf(FactsService);
  });

  it("writes the filters, then upserts and prunes each stored measure at both levels, and nothing for none", async () => {
    const { calls, providers } = build([]);
    const { instance } = await buildTestingModule(FactsService, { providers });

    await instance.refresh();

    expect(calls.filter(([method]) => method === "execute")).toHaveLength(5);
  });

  it("builds each measure's aggregate from its catalog row, guarding the input with its predicate", async () => {
    const { calls, providers } = build([
      Object.assign(new Measure(), {
        aggregate: "sum",
        expression: "1",
        id: "events-id",
        predicate: 'e."start" = e."end"',
      }),
      Object.assign(new Measure(), {
        aggregate: "min",
        expression: 'extract(epoch from e."start")',
        id: "first-id",
        predicate: null,
      }),
    ]);
    const { instance } = await buildTestingModule(FactsService, { providers });

    await instance.refresh();

    const selected = calls
      .filter(([method]) => method === "addSelect")
      .map(([, [expression]]) => expression);

    expect(selected).toContain('sum(case when e."start" = e."end" then 1 end)');
    expect(selected).toContain('min(extract(epoch from e."start"))');
    expect(calls.filter(([method]) => method === "execute")).toHaveLength(11);
  });
});
