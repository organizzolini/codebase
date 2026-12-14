import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersService } from "../numbers/numbers.service";

import { NumberService } from "./number.service";

const rowsOf = vi.fn<NumbersService["rowsOf"]>();
const query =
  vi.fn<(text: string, parameters?: unknown[]) => Promise<unknown>>();

const build = async (): Promise<NumberService> => {
  const { instance } = await buildTestingModule(NumberService, {
    providers: [
      { provide: NumbersService, useValue: { rowsOf } },
      { provide: getDataSourceToken(), useValue: { query } },
    ],
  });

  return instance;
};

describe(NumberService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumberService, {
      providers: [
        { provide: NumbersService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(NumberService);
  });

  it("assembles the page from the row, the divisor walk and the two sequences", async () => {
    const service = await build();
    rowsOf.mockResolvedValue([
      {
        fields: [{ slug: "divisor-sum", value: 28 }],
        tags: ["abundant"],
        value: 12,
      },
    ]);
    query
      .mockResolvedValueOnce([{ maximum: "100" }])
      .mockResolvedValueOnce([{ path: ["12", "16", "0"] }])
      .mockResolvedValueOnce([{ path: ["12", "11", "1"] }])
      .mockResolvedValueOnce([{ value: "6" }, { value: "1" }, { value: "2" }]);

    await expect(service.number(12)).resolves.toStrictEqual({
      divisors: [1, 2, 6, 12],
      fields: [{ slug: "divisor-sum", value: 28 }],
      partners: [],
      sequences: [
        { ending: "missing", kind: "aliquot", terms: [12, 16, 0] },
        { ending: "missing", kind: "quasi-aliquot", terms: [12, 11, 1] },
      ],
      tags: ["abundant"],
      value: 12,
    });
  });

  it("lists the other member of an amicable pair as the partner of 220", async () => {
    rowsOf.mockResolvedValue([{ fields: [], tags: [], value: 220 }]);
    query
      .mockResolvedValueOnce([{ maximum: "10000" }])
      .mockResolvedValueOnce([{ path: ["220", "284", "220"] }])
      .mockResolvedValueOnce([{ path: ["220", "284", "220"] }])
      .mockResolvedValueOnce([{ value: "1" }]);

    const service = await build();
    const page = await service.number(220);

    expect(page.partners).toStrictEqual([284]);
    expect(page.sequences[0]).toStrictEqual({
      ending: "repeat",
      kind: "aliquot",
      terms: [220, 284, 220],
    });
  });

  it("lists a lone start when the walk returns no row", async () => {
    const service = await build();
    rowsOf.mockResolvedValue([{ fields: [], tags: [], value: 1 }]);
    query
      .mockResolvedValueOnce([{ maximum: null }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    const page = await service.number(1);

    expect(page.divisors).toStrictEqual([1]);
    expect(page.sequences[0]?.terms).toStrictEqual([1]);
  });

  it("names a number that is not stored NOT_FOUND", async () => {
    const service = await build();
    rowsOf.mockResolvedValue([]);

    await expect(service.number(101)).rejects.toThrow(/101/);
  });
});
