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

  /** An attribute's storage. */
  function read(slug: string): QuerySqlStorage | undefined {
    return service.mapOf(RELATION).read(slug);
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
    ["perfection", undefined],
    ["nothing", undefined],
  ])("stores %s as %s", (slug, kind) => {
    expect(read(slug)?.kind).toBe(kind);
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
