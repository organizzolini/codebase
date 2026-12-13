import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerService } from "./checkpointer.service";

import type { PoolEmitter } from "./checkpointer.types";
import type { MockInstance } from "vitest";

const moduleOptions = {
  providers: [
    { provide: CHECKPOINTER_OPTIONS, useValue: { project: "unreachable" } },
    {
      provide: ConfigService,
      useValue: {
        get: (key: string): string | undefined =>
          key === "UNREACHABLE_POSTGRES_PORT" ? "1" : undefined,
      },
    },
  ],
};

const appOptions = {
  providers: [
    { provide: CHECKPOINTER_OPTIONS, useValue: { project: "app" } },
    {
      provide: ConfigService,
      useValue: {
        get: (key: string): string | undefined =>
          ({
            APP_POSTGRES_DATABASE: "app_database",
            APP_POSTGRES_HOST: "database.test",
            APP_POSTGRES_PASSWORD: "p@ss/word",
            APP_POSTGRES_PORT: "5433",
            APP_POSTGRES_SCHEMA: "app",
            APP_POSTGRES_USERNAME: "app user",
          })[key],
      },
    },
  ],
};

/** A saver that opens, whose `put` is the given spy and whose pool is the given emitter. */
function stubSaver(
  put: PostgresSaver["put"],
  pool?: PoolEmitter,
): MockInstance<typeof PostgresSaver.fromConnString> {
  return vi.spyOn(PostgresSaver, "fromConnString").mockReturnValue({
    end: vi.fn<PostgresSaver["end"]>(),
    pool,
    put,
    setup: vi.fn<PostgresSaver["setup"]>(),
  } as unknown as PostgresSaver);
}

describe(CheckpointerService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(CheckpointerService);
  });

  it("closes nothing when nothing was opened", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.onModuleDestroy()).resolves.toBeUndefined();
  });

  it("lets a failed setup through, closes it, and tries again on the next call", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.saver()).rejects.toThrow(Error);
    await expect(instance.saver()).rejects.toThrow(Error);
  });

  it("fails a query when the database cannot be reached", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.query("SELECT 1", [])).rejects.toThrow(Error);

    await instance.onModuleDestroy();
  });

  it("names the module to import when it was given no options", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CheckpointerService, {
      providers: [
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    });

    expect(() => instance.connection()).toThrow(
      "import CheckpointerModule.forRoot({ project })",
    );
  });

  it("opens the saver at the connection written as an address with the login escaped", async () => {
    expect.hasAssertions();

    const fromConnString = stubSaver(vi.fn<PostgresSaver["put"]>());
    const { instance } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );

    await instance.saver();

    expect(fromConnString).toHaveBeenCalledWith(
      "postgresql://app%20user:p%40ss%2Fword@database.test:5433/app_database",
      { schema: "app" },
    );
  });

  it("absorbs idle pool errors without replacing an existing listener", async () => {
    expect.hasAssertions();

    const listeners: (() => void)[] = [];
    const pool: PoolEmitter = {
      listenerCount: () => listeners.length,
      on: (_eventName, listener) => {
        listeners.push(listener);
      },
    };

    stubSaver(vi.fn<PostgresSaver["put"]>(), pool);

    const { instance: firstService } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );
    const first = await firstService.saver();

    expect(listeners).toHaveLength(1);
    expect(() => {
      listeners[0]?.();
    }).not.toThrow();

    const { instance: secondService } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );
    const second = await secondService.saver();

    expect(first).toBe(second);
    expect(listeners).toHaveLength(1);
  });

  it("opens a saver without a pool emitter unchanged", async () => {
    expect.hasAssertions();

    stubSaver(vi.fn<PostgresSaver["put"]>());

    const { instance } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );

    await expect(instance.saver()).resolves.toBeDefined();
  });

  it("keeps the config's metadata on a checkpoint, without LangGraph's own keys", async () => {
    expect.hasAssertions();

    const put = vi
      .fn<PostgresSaver["put"]>()
      .mockResolvedValue({ configurable: { thread_id: "saved" } });

    stubSaver(put);

    const { instance } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );
    const saver = await instance.saver();

    await expect(
      saver.put(
        {
          metadata: {
            kind: "report",
            langgraph_node: "one",
            ls_integration: "langgraph",
            thread_id: "thread",
          },
        },
        {} as never,
        { parents: {}, source: "loop", step: 1 },
        {},
      ),
    ).resolves.toStrictEqual({ configurable: { thread_id: "saved" } });
    expect(put).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      { kind: "report", parents: {}, source: "loop", step: 1 },
      {},
    );
  });

  it("saves a checkpoint's own metadata when the config has none", async () => {
    expect.hasAssertions();

    const put = vi
      .fn<PostgresSaver["put"]>()
      .mockResolvedValue({ configurable: { thread_id: "saved" } });

    stubSaver(put);

    const { instance } = await buildTestingModule(
      CheckpointerService,
      appOptions,
    );
    const saver = await instance.saver();

    await saver.put(
      {},
      {} as never,
      { parents: {}, source: "input", step: -1 },
      {},
    );

    expect(put).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      { parents: {}, source: "input", step: -1 },
      {},
    );
  });
});
