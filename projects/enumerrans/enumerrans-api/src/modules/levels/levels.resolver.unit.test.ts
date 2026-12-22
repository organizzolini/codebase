import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LevelsResolver } from "./levels.resolver";
import { LevelsService } from "./levels.service";

import type { LevelPageEntity } from "./modules/headings/headings.entities";
import type { GraphQLData } from "@codebase/interface";

describe(LevelsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LevelsResolver, {
      providers: [{ provide: LevelsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(LevelsResolver);
  });

  it("passes the query and the metrics to the service", async () => {
    const page: GraphQLData<LevelPageEntity> = {
      headings: [],
      pageInfo: { page: 1, size: 5, total: 0 },
    };
    const level = vi.fn<LevelsService["level"]>().mockResolvedValue(page);
    const { instance } = await buildTestingModule(LevelsResolver, {
      providers: [{ provide: LevelsService, useValue: { level } }],
    });
    const query = { pagination: { page: 1, size: 5 } };

    await expect(instance.level(query, ["mean-divisor-sum"])).resolves.toBe(
      page,
    );

    await instance.level(query);

    expect(level).toHaveBeenNthCalledWith(1, query, ["mean-divisor-sum"]);
    expect(level).toHaveBeenNthCalledWith(2, query, []);
  });
});
