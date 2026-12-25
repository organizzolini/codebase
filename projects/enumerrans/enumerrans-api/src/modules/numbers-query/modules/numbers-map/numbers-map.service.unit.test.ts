import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import { NumbersMapService } from "./numbers-map.service";

import type { QuerySqlStorage } from "@codebase/persistence";

const RELATION = "enumerrans_analytical.numbers";

describe(NumbersMapService, () => {
  let service: NumbersMapService;

  beforeAll(async () => {
    const built = await buildTestingModule(NumbersMapService, {
      providers: [NumbersPagingService],
    });
    service = built.instance;
  });

  /** An attribute's storage, grouping by `level`. */
  function read(slug: string, level?: string): QuerySqlStorage | undefined {
    return service.mapOf(RELATION, level).read(slug);
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersMapService, {
      providers: [NumbersPagingService],
    });

    expect(instance).toBeInstanceOf(NumbersMapService);
  });

  it.each([
    ["divisor-count-by-10", "custom"],
    ["divisor-count", "custom"],
    ["value", "custom"],
    ["primality", "flags"],
    ["weird", undefined],
    ["nothing", undefined],
  ])("stores %s as %s", (slug, kind) => {
    expect(read(slug)?.kind).toBe(kind);
  });

  it("reads the carried columns of the level grouped by alone", () => {
    const columnOf = (level?: string): string | undefined => {
      const storage = read("perfection", level);

      return storage?.kind === "flags"
        ? storage.columnOf("divisor-averages")
        : undefined;
    };

    expect(columnOf()).toBe(`(n."divisor_averages")`);
    expect(columnOf("perfection")).toBe(`(n."harmonic" or n."sublime")`);
  });

  it("names the numbers, their ties and their paging", () => {
    const map = service.mapOf(RELATION);

    expect(map.items).toStrictEqual({
      from: `${RELATION} as n`,
      id: `n."value"`,
    });
    expect(map.ties).toStrictEqual([`n."value"`]);
    expect(map.paging).toBeTypeOf("function");
  });
});
