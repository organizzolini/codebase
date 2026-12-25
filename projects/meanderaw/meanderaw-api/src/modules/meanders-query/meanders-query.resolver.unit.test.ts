import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeandersQueryResolver } from "./meanders-query.resolver";
import { MeandersQueryService } from "./meanders-query.service";

describe(MeandersQueryResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersQueryResolver, {
      providers: [{ provide: MeandersQueryService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(MeandersQueryResolver);
  });

  it("passes the query to the service", async () => {
    const meanders = vi.fn<MeandersQueryService["meanders"]>();
    const { instance } = await buildTestingModule(MeandersQueryResolver, {
      providers: [{ provide: MeandersQueryService, useValue: { meanders } }],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.meanders(query);

    expect(meanders).toHaveBeenCalledWith(query);
  });
});
