import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { BitmapQueryService, UnknownSlugError } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LevelsService } from "./levels.service";

import type { BitmapLevel } from "@codebase/persistence";

const level = vi.fn<BitmapQueryService["level"]>();
const query =
  vi.fn<(text: string, parameters: unknown[]) => Promise<unknown>>();

const build = async (): Promise<LevelsService> => {
  const { instance } = await buildTestingModule(LevelsService, {
    providers: [
      { provide: BitmapQueryService, useValue: { level } },
      { provide: getDataSourceToken(), useValue: { query } },
    ],
  });

  return instance;
};

const PAGE = { pagination: { page: 2, size: 5 } };

describe(LevelsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LevelsService, {
      providers: [
        { provide: BitmapQueryService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(LevelsService);
  });

  it("names and measures the headings the bitmap service counts", async () => {
    const result: BitmapLevel = {
      headings: [
        {
          count: 4,
          filter: { group: "primality", slug: "prime" },
          measures: { count: 4, sum_divisor_sum: 10 },
        },
      ],
      total: 9,
    };

    level.mockResolvedValue(result);
    query.mockResolvedValue([
      {
        end: null,
        field: null,
        group: "primality",
        name: "Prime",
        note: "Two divisors.",
        slug: "prime",
        start: null,
        value: null,
      },
    ]);

    const service = await build();
    const page = await service.level(
      { ...PAGE, grouping: { levels: ["primality"] } },
      ["mean-divisor-sum"],
    );

    expect(page).toStrictEqual({
      headings: [
        {
          count: 4,
          filter: "primality/prime",
          metrics: [{ slug: "mean-divisor-sum", value: 2.5 }],
          name: "Prime",
          note: "Two divisors.",
        },
      ],
      pageInfo: { page: 2, size: 5, total: 9 },
    });

    const [tables, asked, position] = level.mock.calls[0] ?? [];

    expect(tables?.members).toStrictEqual({ key: "value", table: "numbers" });
    expect(asked?.measures).toStrictEqual([
      { aggregate: "count", name: "count" },
      { aggregate: "sum", column: "divisor_sum", name: "sum_divisor_sum" },
    ]);
    expect(position?.page).toStrictEqual({ limit: 5, offset: 5 });
  });

  it("asks for no measures when no metric is asked", async () => {
    const service = await build();
    level.mockResolvedValue({ headings: [], total: 0 });

    await service.level(PAGE);

    expect(level).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ measures: [] }),
      expect.anything(),
    );
  });

  it("rejects more metrics than a level query may ask for as BAD_USER_INPUT", async () => {
    const service = await build();

    await expect(
      service.level(
        { ...PAGE, grouping: { levels: ["primality"] } },
        Array.from({ length: 9 }, () => "mean-divisor-sum"),
      ),
    ).rejects.toMatchObject({ extensions: { code: "BAD_USER_INPUT" } });
  });

  it("turns the service's unknown slug into NOT_FOUND", async () => {
    const service = await build();
    level.mockRejectedValue(new UnknownSlugError("nope"));

    await expect(
      service.level({ ...PAGE, grouping: { levels: ["nope"] } }),
    ).rejects.toThrow(/nope/);
  });
});
