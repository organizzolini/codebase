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

  it("names the tables bare when the entity has no schema", async () => {
    expect.hasAssertions();

    const manager = createMock<EntityManager>();
    vi.mocked(manager.transaction).mockImplementation(
      // 🎯 Runs the body on the manager itself.
      async (...args: unknown[]) => {
        const [body] = args;
        if (typeof body === "function") await body(manager);
      },
    );
    const metadata = createMock<EntityMetadata>({ tablePath: "tag_trees" });
    Object.assign(metadata, { schema: undefined });
    vi.mocked(manager.dataSource.getMetadata).mockReturnValue(metadata);

    await refreshTagTrees(manager);

    expect(vi.mocked(manager.query).mock.calls[0]?.[0]).toBe(
      'DELETE FROM "tag_trees"',
    );
    expect(vi.mocked(manager.query).mock.calls[1]?.[0]).toContain(
      'FROM "tags"',
    );
  });
});
