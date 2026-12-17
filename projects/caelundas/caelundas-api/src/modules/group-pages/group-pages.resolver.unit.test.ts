import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesReadService } from "./modules/group-pages-read/group-pages-read.service";

describe(GroupPagesResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupPagesResolver, {
      providers: [{ provide: GroupPagesReadService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(GroupPagesResolver);
  });

  it("answers eventGroupPages with what the service reads", async () => {
    expect.hasAssertions();

    const pages = [
      { nodes: [], pageInfo: { count: 1, limit: 100, page: 1 }, totalCount: 0 },
    ];
    const read = vi
      .fn<(query: unknown) => Promise<typeof pages>>()
      .mockResolvedValue(pages);
    const { instance } = await buildTestingModule(GroupPagesResolver, {
      providers: [{ provide: GroupPagesReadService, useValue: { read } }],
    });
    const query = { depth: 2 };

    await expect(instance.eventGroupPages(query)).resolves.toBe(pages);
    expect(read).toHaveBeenCalledWith(query);
  });
});
