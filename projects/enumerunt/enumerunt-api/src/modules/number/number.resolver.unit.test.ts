import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumberResolver } from "./number.resolver";
import { NumberService } from "./number.service";

import type { NumberPageEntity } from "./number.entities";
import type { GraphQLData } from "@codebase/interface";

describe(NumberResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumberResolver, {
      providers: [{ provide: NumberService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(NumberResolver);
  });

  it("passes the value to the service", async () => {
    const page: GraphQLData<NumberPageEntity> = {
      divisors: [1],
      fields: [],
      partners: [],
      sequences: [],
      tags: [],
      value: 1,
    };
    const number = vi.fn<NumberService["number"]>().mockResolvedValue(page);
    const { instance } = await buildTestingModule(NumberResolver, {
      providers: [{ provide: NumberService, useValue: { number } }],
    });

    await expect(instance.number(1)).resolves.toBe(page);
    expect(number).toHaveBeenCalledWith(1);
  });
});
