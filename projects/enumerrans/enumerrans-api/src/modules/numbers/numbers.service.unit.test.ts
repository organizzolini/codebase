import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { BitmapQueryService, UnknownSlugError } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersService } from "./numbers.service";

const members = vi.fn<BitmapQueryService["members"]>();
const query =
  vi.fn<(text: string, parameters: unknown[]) => Promise<unknown>>();

const build = async (): Promise<NumbersService> => {
  const { instance } = await buildTestingModule(NumbersService, {
    providers: [
      { provide: BitmapQueryService, useValue: { members } },
      { provide: getDataSourceToken(), useValue: { query } },
    ],
  });

  return instance;
};

/** Answers the rows query, then the tags query. */
const answer = (rows: unknown[], tags: unknown[]): void => {
  query.mockReset();
  query.mockResolvedValueOnce(rows).mockResolvedValueOnce(tags);
};

describe(NumbersService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersService, {
      providers: [
        { provide: BitmapQueryService, useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(NumbersService);
  });

  describe("rowsOf", () => {
    it("keeps the order given, skips values not stored, and filters the tags asked for", async () => {
      const service = await build();
      answer(
        [
          { divisor_sum: "28", value: "12" },
          { divisor_sum: "3", value: "2" },
        ],
        [
          { slug: "abundant", value: 12 },
          { slug: "composite", value: 12 },
          { slug: "prime", value: 2 },
        ],
      );

      await expect(
        service.rowsOf([12, 2, 999], ["divisor-sum"], ["composite", "prime"]),
      ).resolves.toStrictEqual([
        {
          fields: [{ slug: "divisor-sum", value: 28 }],
          tags: ["composite"],
          value: 12,
        },
        {
          fields: [{ slug: "divisor-sum", value: 3 }],
          tags: ["prime"],
          value: 2,
        },
      ]);
      expect(query).toHaveBeenCalledTimes(2);
    });

    it("selects every field and tag by default, two queries in all", async () => {
      const service = await build();
      answer([{ value: "6" }], [{ slug: "perfect", value: 6 }]);

      const [row] = await service.rowsOf([6]);

      expect(row?.tags).toStrictEqual(["perfect"]);
      expect(row?.fields.length).toBeGreaterThan(5);
      expect(query).toHaveBeenCalledTimes(2);
    });
  });

  describe("numbers", () => {
    it("pages the members the bitmap service finds", async () => {
      const service = await build();
      members.mockResolvedValue({ members: [3n, 5n], total: 25 });
      answer([{ value: "3" }, { value: "5" }], []);

      await expect(
        service.numbers({
          pagination: { page: 2, size: 2 },
          selecting: { fields: [], tags: [] },
        }),
      ).resolves.toStrictEqual({
        numbers: [
          { fields: [], tags: [], value: 3 },
          { fields: [], tags: [], value: 5 },
        ],
        pageInfo: { page: 2, size: 2, total: 25 },
      });
      expect(members).toHaveBeenCalledWith(
        expect.objectContaining({
          members: { key: "value", table: "numbers" },
        }),
        expect.anything(),
        expect.objectContaining({ page: { limit: 2, offset: 2 } }),
      );
    });

    it("answers selected attributes as the same fields and tags", async () => {
      const service = await build();
      members.mockResolvedValue({ members: [12n], total: 1 });
      const rows = [{ divisor_sum: "28", value: "12" }];
      const tags = [
        { slug: "abundant", value: 12 },
        { slug: "composite", value: 12 },
      ];
      const pagination = { page: 1, size: 1 };
      answer(rows, tags);
      const named = await service.numbers({
        pagination,
        selecting: { fields: ["divisor-sum"], tags: ["composite"] },
      });
      answer(rows, tags);

      await expect(
        service.numbers({
          pagination,
          selecting: { attributes: ["divisor-sum", "composite"] },
        }),
      ).resolves.toStrictEqual(named);
    });

    it("turns an unknown slug into NOT_FOUND", async () => {
      const service = await build();
      members.mockRejectedValue(new UnknownSlugError("nope"));

      await expect(
        service.numbers({
          grouping: { levels: ["nope"] },
          pagination: { page: 1, size: 2 },
        }),
      ).rejects.toThrow(/nope/);
    });
  });
});
