import { MessageChannel } from "node:worker_threads";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  DrawWorkerReply,
  DrawWorkerTask,
} from "./modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.types";
import type { MeanderRecord } from "@codebase/meanderaw-db";
import type * as NestCore from "@nestjs/core";
import type * as WorkerThreads from "node:worker_threads";

const { codes, records, threads } = vi.hoisted(() => {
  const state: { port: null | WorkerThreads.MessagePort } = { port: null };

  return {
    codes:
      vi.fn<
        (shape: DrawWorkerTask["shape"], masks: readonly number[]) => string[]
      >(),
    records:
      vi.fn<
        (
          shape: DrawWorkerTask["shape"],
          items: readonly unknown[],
        ) => MeanderRecord[]
      >(),
    threads: state,
  };
});

vi.mock("node:worker_threads", async (importOriginal) => {
  const actual = await importOriginal<typeof WorkerThreads>();

  return {
    ...actual,
    get parentPort(): null | WorkerThreads.MessagePort {
      return threads.port;
    },
  };
});

vi.mock("@nestjs/core", async (importOriginal) => ({
  ...(await importOriginal<typeof NestCore>()),
  NestFactory: {
    createApplicationContext: vi
      .fn<
        () => Promise<{
          get: () => { codes: typeof codes; records: typeof records };
        }>
      >()
      .mockResolvedValue({ get: () => ({ codes, records }) }),
  },
}));

/**
 * `src/worker.ts` only ever runs inside a thread the pool spawns, where
 * coverage cannot follow it, so it is imported in-process here, with one
 * end of a real `MessageChannel` as its `parentPort` and its Nest context
 * faked, and the test plays the pool on the channel's other end.
 */
describe("worker", () => {
  const task = {
    items: [{ code: "a", isHardcoded: false }],
    shape: { columns: 2, rows: 3 },
  };
  let channel: MessageChannel;

  /** Boots the entry point, hands it a task, and resolves with its reply. */
  const send = async (
    sent: DrawWorkerTask = task,
  ): Promise<DrawWorkerReply> => {
    threads.port = channel.port1;
    await import("./worker");

    const reply = new Promise<DrawWorkerReply>((resolve) => {
      channel.port2.once("message", resolve);
    });

    channel.port2.postMessage(sent);

    return reply;
  };

  beforeEach(() => {
    vi.resetModules();
    codes.mockReset();
    records.mockReset();
    channel = new MessageChannel();
  });

  afterEach(() => {
    channel.port1.close();
    channel.port2.close();
  });

  it("spells a batch of masks and posts the Codes back", async () => {
    codes.mockReturnValue(["a"]);

    await expect(
      send({ masks: [1, 2], shape: task.shape }),
    ).resolves.toStrictEqual({ codes: ["a"] });
    expect(codes).toHaveBeenCalledWith(task.shape, [1, 2]);
  });

  it("measures each batch of meanders and posts the rows back", async () => {
    records.mockReturnValue([]);

    await expect(send()).resolves.toStrictEqual({ records: [] });
    expect(records).toHaveBeenCalledWith(task.shape, task.items);
  });

  it("posts a failed batch's error message rather than throwing it", async () => {
    records.mockImplementation(() => {
      throw new Error("💥 the drawing broke");
    });

    await expect(send()).resolves.toStrictEqual({
      error: "💥 the drawing broke",
    });
  });

  it("posts anything else a batch throws as text", async () => {
    const thrown: unknown = "a bare string";

    records.mockImplementation(() => {
      throw thrown;
    });

    await expect(send()).resolves.toStrictEqual({ error: "a bare string" });
  });

  it("refuses to run outside a worker thread", async () => {
    threads.port = null;

    await expect(import("./worker")).rejects.toThrow(
      "src/worker.ts runs only as a worker thread",
    );
  });
});
