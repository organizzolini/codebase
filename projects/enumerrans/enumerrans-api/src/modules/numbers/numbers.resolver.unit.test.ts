import { describe, expect, it, vi } from "vitest";

import { QueryPathsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

import type { NumbersPageEntity } from "./numbers.entities";
import type { GraphQLData } from "@codebase/interface";

describe(NumbersResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [QueryPathsService, { provide: NumbersService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(NumbersResolver);
  });

  it("passes the query and the metrics to the service", async () => {
    const page: GraphQLData<NumbersPageEntity> = {
      numbers: [],
      pageInfo: { page: 1, size: 5, total: 0 },
    };
    const pages = vi.fn<NumbersService["pages"]>().mockResolvedValue([page]);
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [
        QueryPathsService,
        { provide: NumbersService, useValue: { pages } },
      ],
    });
    const query = { pagination: { page: 1, size: 5 } };

    await expect(instance.numbers(query, ["mean-divisor-sum"])).resolves.toBe(
      page,
    );

    await instance.numbers(query);

    expect(pages).toHaveBeenNthCalledWith(1, [query], ["mean-divisor-sum"]);
    expect(pages).toHaveBeenNthCalledWith(2, [query], []);
  });
  it("asks the query once for each path", async () => {
    const pages = vi.fn<NumbersService["pages"]>();
    const { instance } = await buildTestingModule(NumbersResolver, {
      providers: [
        QueryPathsService,
        { provide: NumbersService, useValue: { pages } },
      ],
    });
    const query = { pagination: { page: 1, size: 5 } };
    const paths = [["primality/prime"], ["primality/composite"]];
    const queries = paths.map((path) => ({ ...query, path }));

    await instance.numbersByPath(query, paths, ["mean-divisor-sum"]);
    await instance.numbersByPath(query, paths);

    expect(pages).toHaveBeenNthCalledWith(1, queries, ["mean-divisor-sum"]);
    expect(pages).toHaveBeenNthCalledWith(2, queries, []);
  });
});
