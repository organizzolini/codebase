import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilterableService } from "./filterable.service";

const query = vi.fn<(sql: string) => Promise<unknown[]>>();

describe(FilterableService, () => {
  let service: FilterableService;

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(FilterableService, {
      providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
    }));
  });

  it("reads no flag when there is no filter to clean", async () => {
    await expect(service.sanitize(null)).resolves.toBeNull();
    await expect(service.sanitize(undefined)).resolves.toBeUndefined();
    expect(query).not.toHaveBeenCalled();
  });

  it("splits an any-of rule by branch after reading the tag graph", async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { branch_id: "transit", root_id: "root", tag_id: "transit" },
      { branch_id: "zodiac", root_id: "root", tag_id: "aries" },
    ]);

    const filter = await service.sanitize({
      combinator: "and",
      rules: [
        {
          operator: "is_any_of",
          path: ["tag:root"],
          values: ["transit", "aries"],
        },
      ],
    } as never);

    expect(filter?.groups?.[0]?.rules).toStrictEqual([
      { operator: "is_any_of", path: ["tag:root"], values: ["transit"] },
      { operator: "is_any_of", path: ["tag:root"], values: ["aries"] },
    ]);
  });

  it("drops silently what the flag keeps out of the filter", async () => {
    query.mockResolvedValue([{ id: "no-filter" }]);

    await expect(
      service.sanitize({
        combinator: "and",
        rules: [
          {
            operator: "is_any_of",
            path: ["tag:root"],
            values: ["no-filter", "kept"],
          },
        ],
      } as never),
    ).resolves.toStrictEqual({
      combinator: "and",
      groups: [],
      rules: [{ operator: "is_any_of", path: ["tag:root"], values: ["kept"] }],
    });
  });
});
