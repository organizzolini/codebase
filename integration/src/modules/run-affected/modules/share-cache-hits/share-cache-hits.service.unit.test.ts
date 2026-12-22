import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TaskDatabaseService } from "../../../task-database/task-database.service";

import { REMOTE_CACHE_FACTORY } from "./share-cache-hits.constants";
import { ShareCacheHitsService } from "./share-cache-hits.service";

import type { RemoteCache, RemoteCacheFactory } from "./share-cache-hits.types";

/** Half a second into a second, as Nx records whole seconds. */
const SINCE = Date.UTC(2026, 0, 1, 12, 0, 0, 500);
const BEFORE_THE_RUN = "2026-01-01 11:00:00";
const DURING_THE_RUN = "2026-01-01 12:00:05";
const TOKEN = "dummy-token";

interface Row {
  accessedAt?: string;
  code?: number;
  createdAt?: string;
  hash: string;
  isCacheEntry?: boolean;
}

describe(ShareCacheHitsService, () => {
  const store = vi.fn<RemoteCache["store"]>();
  const createRemoteCache = vi.fn<RemoteCacheFactory>();
  let cache: string;
  let data: string;

  /** Writes a task database of Nx's shape, and each row's terminal output. */
  const seed = (rows: readonly Row[], name = "machine-v6.db"): void => {
    const connection = new DatabaseSync(path.join(data, name));

    connection.exec(
      "CREATE TABLE cache_outputs (hash TEXT PRIMARY KEY, code INTEGER, size INTEGER, is_cache_entry BOOLEAN, created_at TIMESTAMP, accessed_at TIMESTAMP)",
    );
    for (const row of rows) {
      connection
        .prepare("INSERT INTO cache_outputs VALUES (?, ?, 0, ?, ?, ?)")
        .run(
          row.hash,
          row.code ?? 0,
          row.isCacheEntry === false ? 0 : 1,
          row.createdAt ?? BEFORE_THE_RUN,
          row.accessedAt ?? DURING_THE_RUN,
        );
      writeFileTree(cache, {
        [`terminalOutputs/${row.hash}`]: `output of ${row.hash}`,
      });
    }
    connection.close();
  };

  /** Shares the hits since the run started, and returns the lines. */
  const share = async (): Promise<string[]> => {
    const { instance } = await buildTestingModule(ShareCacheHitsService, {
      providers: [
        TaskDatabaseService,
        { provide: ConfigService, useValue: new ConfigService() },
        { provide: REMOTE_CACHE_FACTORY, useValue: createRemoteCache },
      ],
    });
    const report = await instance.share(SINCE);

    return report.lines;
  };

  const uploaded = (): string[] => store.mock.calls.map(([hash]) => hash);

  beforeEach(() => {
    const root = createTemporaryDirectory("share-cache-hits");

    cache = path.join(root, "cache");
    data = path.join(root, "workspace-data");
    fs.mkdirSync(cache);
    fs.mkdirSync(data);
    overrideEnvironment({
      NX_CACHE_DIRECTORY: cache,
      NX_SELF_HOSTED_REMOTE_CACHE_ACCESS_TOKEN: TOKEN,
      NX_WORKSPACE_DATA_DIRECTORY: data,
    });
    store.mockReset().mockResolvedValue(true);
    createRemoteCache
      .mockReset()
      .mockReturnValue(createMock<RemoteCache>({ store }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ShareCacheHitsService, {
      mocks: [ConfigService, TaskDatabaseService],
      providers: [
        { provide: REMOTE_CACHE_FACTORY, useValue: createRemoteCache },
      ],
    });

    expect(instance).toBeInstanceOf(ShareCacheHitsService);
  });

  it("uploads only the cache entries created before and read during the run", async () => {
    expect.hasAssertions();

    seed([
      { hash: "hit" },
      { accessedAt: "2026-01-01 12:00:00", hash: "read-as-the-run-started" },
      { accessedAt: "2026-01-01 11:59:59", hash: "unread" },
      { createdAt: "2026-01-01 12:00:00", hash: "made-by-this-run" },
      { hash: "output-only", isCacheEntry: false },
    ]);

    await expect(share()).resolves.toStrictEqual([
      "📤 Shared 2 cache hits with the shared cache",
    ]);
    expect(uploaded().toSorted()).toStrictEqual([
      "hit",
      "read-as-the-run-started",
    ]);
  });

  it("passes each entry's cache directory, terminal output, and code", async () => {
    expect.hasAssertions();

    seed([{ hash: "passed" }, { code: 1, hash: "failed" }]);
    await share();

    expect(store.mock.calls.toSorted()).toStrictEqual([
      ["failed", cache, "output of failed", 1],
      ["passed", cache, "output of passed", 0],
    ]);
  });

  it.each([
    ["there is no database", (): void => undefined],
    [
      "nothing was read",
      (): void => {
        seed([{ accessedAt: BEFORE_THE_RUN, hash: "unread" }]);
      },
    ],
  ])("reports that there is nothing to share when %s", async (_, arrange) => {
    expect.hasAssertions();

    arrange();

    await expect(share()).resolves.toStrictEqual(["⏭️ No cache hits to share"]);
    expect(createRemoteCache).not.toHaveBeenCalled();
  });

  it("counts an entry the server already holds, which store answers with false", async () => {
    expect.hasAssertions();

    seed([{ hash: "held" }]);
    store.mockResolvedValue(false);

    await expect(share()).resolves.toStrictEqual([
      "📤 Shared 1 cache hits with the shared cache",
    ]);
  });

  it("warns of a failed upload without the token, and uploads the rest", async () => {
    expect.hasAssertions();

    seed([{ hash: "a" }, { hash: "b" }]);
    store.mockRejectedValueOnce(new Error(`refused\n  Bearer ${TOKEN}`));

    await expect(share()).resolves.toStrictEqual([
      "📤 Shared 1 cache hits with the shared cache",
      "⚠️ Could not share a: Error: refused Bearer ***",
    ]);
    expect(uploaded()).toStrictEqual(["a", "b"]);
  });

  it("warns of a missing terminal output, and uploads the rest", async () => {
    expect.hasAssertions();

    seed([{ hash: "a" }, { hash: "b" }]);
    fs.rmSync(path.join(cache, "terminalOutputs", "a"));

    const lines = await share();

    expect(lines).toStrictEqual([
      "📤 Shared 1 cache hits with the shared cache",
      expect.stringContaining("⚠️ Could not share a: Error: ENOENT"),
    ]);
    expect(uploaded()).toStrictEqual(["b"]);
  });

  it.each([
    [
      "the database cannot be opened",
      (): void => {
        writeFileTree(data, { "machine-v6.db": "not a database".repeat(100) });
      },
    ],
    [
      "the rows cannot be read",
      (): void => {
        new DatabaseSync(path.join(data, "machine-v6.db")).close();
      },
    ],
    [
      "the uploader cannot be built",
      (): void => {
        seed([{ hash: "a" }]);
        createRemoteCache.mockImplementation(() => {
          throw new Error("no uploader");
        });
      },
    ],
  ])("only warns when %s", async (_, arrange) => {
    expect.hasAssertions();

    arrange();

    await expect(share()).resolves.toStrictEqual([
      expect.stringContaining("⚠️ Could not share the cache hits: "),
    ]);
    expect(store).not.toHaveBeenCalled();
  });
});
