import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { refreshTagTrees } from "./tag.utilities";

import type { EntityManager, EntityMetadata } from "typeorm";

// 🧪 Tests

describe(refreshTagTrees, () => {
  it("empties the trees, then fills them, in one transaction", async () => {
    expect.hasAssertions();

    const transaction = createMock<EntityManager>();
    const manager = createMock<EntityManager>();
    vi.mocked(manager.transaction).mockImplementation(
      // 🎯 Runs the body on a manager of its own, as a transaction would.
      async (...args: unknown[]) => {
        const [body] = args;
        if (typeof body === "function") await body(transaction);
      },
    );
    vi.mocked(manager.dataSource.getMetadata).mockReturnValue(
      createMock<EntityMetadata>({
        schema: "meanderaw",
        tablePath: "meanderaw.tag_trees",
      }),
    );

    await refreshTagTrees(manager);

    expect(vi.mocked(transaction.query).mock.calls[0]?.[0]).toBe(
      'DELETE FROM "meanderaw"."tag_trees"',
    );
    expect(transaction.query).toHaveBeenCalledTimes(2);
  });
});
