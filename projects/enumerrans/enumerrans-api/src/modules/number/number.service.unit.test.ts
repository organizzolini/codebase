import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { QueryPathsService, QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersService } from "../numbers/numbers.service";
import { RequestsService } from "../requests/requests.service";

import { NumberService } from "./number.service";

const rowsOf = vi.fn<NumbersService["rowsOf"]>();
const query =
  vi.fn<(text: string, parameters?: unknown[]) => Promise<unknown>>();

const build = async (): Promise<NumberService> => {
  const { instance } = await buildTestingModule(NumberService, {
    providers: [
      { provide: NumbersService, useValue: { rowsOf } },
      { provide: getDataSourceToken(), useValue: { query } },
      RequestsService,
      QueryPathsService,
      QueryRootsService,
    ],
  });

  return instance;
};

describe(NumberService, () => {
  let service: NumberService;

  beforeAll(async () => {
    service = await build();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumberService, {
      providers: [
        { provide: NumbersService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
        RequestsService,
        QueryPathsService,
        QueryRootsService,
      ],
    });

    expect(instance).toBeInstanceOf(NumberService);
  });

  it("assembles the page from the row, the divisor walk and the two sequences", async () => {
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

    const page = await service.number(220);

    expect(page.partners).toStrictEqual([284]);
    expect(page.sequences[0]).toStrictEqual({
      ending: "repeat",
      kind: "aliquot",
      terms: [220, 284, 220],
    });
  });

  it("lists a lone start when the walk returns no row", async () => {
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
    rowsOf.mockResolvedValue([]);

    await expect(service.number(101)).rejects.toThrow(/101/);
  });

  describe("enumerrans-api number", () => {
    describe("sequenceOf", () => {
      it("ends at a missing next term inside the range", () => {
        expect(
          service.sequenceOf("aliquot", [12, 16, 1, 0], 100),
        ).toStrictEqual({
          ending: "missing",
          kind: "aliquot",
          terms: [12, 16, 1, 0],
        });
      });

      it("ends past the stored numbers", () => {
        expect(service.sequenceOf("aliquot", [30, 144], 100).ending).toBe(
          "beyond-range",
        );
      });

      it("ends in a repeat when the last term was seen before", () => {
        expect(service.sequenceOf("aliquot", [6, 6], 100).ending).toBe(
          "repeat",
        );
        expect(service.sequenceOf("aliquot", [95, 25, 6, 6], 100).ending).toBe(
          "repeat",
        );
      });

      it("is a lone start when nothing was walked", () => {
        expect(service.sequenceOf("aliquot", [], 100).terms).toStrictEqual([]);
      });
    });

    describe("partnersOf", () => {
      it("lists the other members of the cycle the sequence returns to", () => {
        expect(
          service.partnersOf({
            ending: "repeat",
            kind: "aliquot",
            terms: [220, 284, 220],
          }),
        ).toStrictEqual([284]);
        expect(
          service.partnersOf({
            ending: "repeat",
            kind: "aliquot",
            terms: [12496, 14288, 15472, 14536, 14264, 12496],
          }),
        ).toStrictEqual([14288, 15472, 14536, 14264]);
      });

      it("has none for a perfect number, a number outside the cycle, or a sequence that does not repeat", () => {
        expect(
          service.partnersOf({
            ending: "repeat",
            kind: "aliquot",
            terms: [6, 6],
          }),
        ).toStrictEqual([]);
        expect(
          service.partnersOf({
            ending: "repeat",
            kind: "aliquot",
            terms: [95, 220, 284, 220],
          }),
        ).toStrictEqual([]);
        expect(
          service.partnersOf({
            ending: "missing",
            kind: "aliquot",
            terms: [12, 0],
          }),
        ).toStrictEqual([]);
      });
    });
  });
});
