import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { inMeanderWriteTransaction } from "./meander.utilities";

import type { DataSource, EntityManager } from "typeorm";

// 🧪 Tests

describe(inMeanderWriteTransaction, () => {
  it("takes the writers' lock before the work, in the work's transaction", async () => {
    const steps: string[] = [];
    const manager = createMock<EntityManager>();
    vi.mocked(manager.query).mockImplementation(async (sql) => {
      await Promise.resolve();
      steps.push(sql);

      return [];
    });
    const dataSource = createMock<DataSource>();
    vi.mocked(dataSource.transaction).mockImplementation(
      // 🎯 Runs the body on the manager, as a transaction would.
      async (...args: unknown[]) => {
        const [body] = args;
        const result: unknown =
          typeof body === "function" ? await body(manager) : undefined;

        return result;
      },
    );

    await expect(
      inMeanderWriteTransaction(dataSource, async (held) => {
        await Promise.resolve();
        steps.push("work");

        return held;
      }),
    ).resolves.toBe(manager);

    expect(steps).toStrictEqual([
      "SELECT pg_advisory_xact_lock(7361040912)",
      "work",
    ]);
  });
});
