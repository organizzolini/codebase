import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS,
  CHECKPOINTER_TEST_PROJECT,
  startCheckpointerDatabase,
} from "../../../testing/checkpointer-database.fixture";

import { CheckpointerService } from "./checkpointer.service";

import type { CheckpointerDatabase } from "../../../testing/checkpointer-database.fixture";

let database: CheckpointerDatabase;
let service: CheckpointerService;

describe(CheckpointerService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startCheckpointerDatabase();
    service = database.module.get(CheckpointerService);
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  it("reads the connection from the project's variables", () => {
    expect(service.connection()).toStrictEqual(database.container.connection);
  });

  it("sets the saver up once, creating its tables in the project's schema", async () => {
    expect.hasAssertions();

    const [first, second] = await Promise.all([
      service.saver(),
      service.saver(),
    ]);
    const tables = await service.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = $1 AND table_name LIKE 'checkpoint%' ORDER BY table_name",
      [CHECKPOINTER_TEST_PROJECT],
    );

    expect(second).toBe(first);
    expect(tables.map(({ table_name: name }) => name)).toStrictEqual([
      "checkpoint_blobs",
      "checkpoint_migrations",
      "checkpoint_writes",
      "checkpoints",
    ]);
  });

  it("starts a thread with a new id, or the one given, and the metadata", () => {
    const generated = service.startThread({ kind: "report" });
    const given = service.startThread({ kind: "report" }, "thread-1");

    expect(generated.threadId).toMatch(/^[\da-f-]{36}$/u);
    expect(generated.configuration).toStrictEqual({
      configurable: { thread_id: generated.threadId },
      metadata: { kind: "report" },
    });
    expect(given.threadId).toBe("thread-1");
  });
});
