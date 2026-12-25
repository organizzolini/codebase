import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { ConfigService } from "@nestjs/config";
import { describe, expect, it, vi } from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TaskDatabaseService } from "../../../task-database/task-database.service";

import { REMOTE_CACHE_FACTORY } from "./share-cache-hits.constants";
import { ShareCacheHitsService } from "./share-cache-hits.service";

import type { RemoteCache, RemoteCacheFactory } from "./share-cache-hits.types";

// A process of its own, as `nx affected` is: Nx's SQLite and Node's
// cannot safely write one file from one process.
const NX_CACHE_SCRIPT = `
const [native, root, step] = process.argv.slice(1);
const { connectToNxDb, NxCache, TaskDetails } = require(native);
const connection = connectToNxDb(root + "/workspace-data");
const cache = new NxCache(root, root + "/cache", connection);
const hashes = ["read-alone", "read-in-a-batch", "unread"];

if (step === "put") {
  new TaskDetails(connection).recordTaskDetails(
    hashes.map((hash) => ({ hash, project: "a", target: "build" })),
  );
  for (const [code, hash] of hashes.entries()) {
    cache.put(hash, "output of " + hash, [], code);
  }
} else {
  const read = [cache.get(hashes[0]), ...cache.getBatch([hashes[1]])];
  process.stdout.write(String(read.filter(Boolean).length));
}
`;

const runNxCache = (root: string, step: "put" | "read"): string =>
  execFileSync(
    process.execPath,
    [
      "-e",
      NX_CACHE_SCRIPT,
      createRequire(import.meta.url).resolve("nx/src/native"),
      root,
      step,
    ],
    { encoding: "utf8" },
  );

/** Nx's timestamp format, which `listCacheHits` compares as text. */
const TIMESTAMP = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/u;

/** The raw timestamp columns of each entry, by hash. */
const readTimestamps = (
  data: string,
): Record<string, { accessed: unknown; created: unknown }> => {
  const names = fs.readdirSync(data).filter((name) => name.endsWith(".db"));
  const rows = names.flatMap((name) => {
    const connection = new DatabaseSync(path.join(data, name));

    try {
      return connection
        .prepare("SELECT hash, created_at, accessed_at FROM cache_outputs")
        .all();
    } finally {
      connection.close();
    }
  });

  return Object.fromEntries(
    rows.map((row) => [
      String(row["hash"]),
      { accessed: row["accessed_at"], created: row["created_at"] },
    ]),
  );
};

/** Dates every entry an hour back, as one an earlier run cached. */
const age = (data: string): void => {
  const names = fs.readdirSync(data).filter((name) => name.endsWith(".db"));

  for (const name of names) {
    const connection = new DatabaseSync(path.join(data, name));

    connection.exec(
      "UPDATE cache_outputs SET created_at = datetime('now', '-1 hour'), accessed_at = datetime('now', '-1 hour')",
    );
    connection.close();
  }
};

// Sharing cache hits relies on Nx moving `accessed_at` when it reads an entry.
// Starting two processes that load Nx took 7 s on a loaded CI runner.
describe(ShareCacheHitsService, { timeout: 30_000 }, () => {
  it("uploads the entries Nx's own cache read, and no other", async () => {
    expect.hasAssertions();

    const root = createTemporaryDirectory("nx-cache");
    const data = path.join(root, "workspace-data");
    fs.mkdirSync(data);
    fs.mkdirSync(path.join(root, "cache", "terminalOutputs"), {
      recursive: true,
    });
    const cache = path.join(root, "cache");
    overrideEnvironment({
      NX_CACHE_DIRECTORY: cache,
      NX_WORKSPACE_DATA_DIRECTORY: data,
    });

    runNxCache(root, "put");
    const written = Object.values(readTimestamps(data));

    expect(written).toHaveLength(3);

    for (const { accessed, created } of written) {
      expect(created).toMatch(TIMESTAMP);
      expect(accessed).toMatch(TIMESTAMP);
    }

    age(data);
    const since = Date.now();

    expect(runNxCache(root, "read")).toBe("2");

    const read = readTimestamps(data);

    expect(read["read-alone"]?.accessed).toMatch(TIMESTAMP);
    expect(read["read-in-a-batch"]?.accessed).toMatch(TIMESTAMP);

    const store = vi.fn<RemoteCache["store"]>().mockResolvedValue(true);
    const { instance, module } = await buildTestingModule(
      ShareCacheHitsService,
      {
        providers: [
          TaskDatabaseService,
          { provide: ConfigService, useValue: new ConfigService() },
          {
            provide: REMOTE_CACHE_FACTORY,
            useValue: vi.fn<RemoteCacheFactory>().mockResolvedValue({ store }),
          },
        ],
      },
    );
    const hits = module.get(TaskDatabaseService).listCacheHits(since);

    expect(hits.map(({ hash }) => hash).toSorted()).toStrictEqual([
      "read-alone",
      "read-in-a-batch",
    ]);

    await instance.share(since);

    expect(store.mock.calls.toSorted()).toStrictEqual([
      ["read-alone", cache, "output of read-alone", 0],
      ["read-in-a-batch", cache, "output of read-in-a-batch", 1],
    ]);
  });
});
