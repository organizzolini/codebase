import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

import type { NumbersPageEntity } from "./numbers.entities";
import type { GraphQLData } from "@codebase/interface";

describe(NumbersResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [{ provide: NumbersService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(NumbersResolver);
  });

  it("passes the query and the metrics to the service", async () => {
    const page: GraphQLData<NumbersPageEntity> = {
      numbers: [],
      pageInfo: { page: 1, size: 5, total: 0 },
    };
    const numbers = vi.fn<NumbersService["numbers"]>().mockResolvedValue(page);
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [{ provide: NumbersService, useValue: { numbers } }],
    });
    const query = { pagination: { page: 1, size: 5 } };

    await expect(instance.numbers(query, ["mean-divisor-sum"])).resolves.toBe(
      page,
    );

    await instance.numbers(query);

    expect(numbers).toHaveBeenNthCalledWith(1, query, ["mean-divisor-sum"]);
    expect(numbers).toHaveBeenNthCalledWith(2, query, []);
  });
});
