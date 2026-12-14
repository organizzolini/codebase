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

  it("passes the query to the service", async () => {
    const page: GraphQLData<NumbersPageEntity> = {
      numbers: [],
      pageInfo: { page: 1, size: 5, total: 0 },
    };
    const numbers = vi.fn<NumbersService["numbers"]>().mockResolvedValue(page);
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [{ provide: NumbersService, useValue: { numbers } }],
    });
    const query = { pagination: { page: 1, size: 5 } };

    await expect(instance.numbers(query)).resolves.toBe(page);
    expect(numbers).toHaveBeenCalledWith(query);
  });
});
