import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TileEnumerationService } from "../../../../../../../enumeration/tile-enumeration.service";

import { DRAW_POOL_BATCH_SIZE, DrawWorkerError } from "./draw-pool.constants";
import { DrawPoolService } from "./draw-pool.service";
import { DrawWorkerService } from "./modules/draw-worker/draw-worker.service";

import type { DrawWorkerItem, DrawWorkerTask } from "./draw-pool.types";
import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { EventEmitter } from "node:events";
import type * as NodeUrl from "node:url";

/** A fake thread's answer, and every thread spawned. */
const { threads } = vi.hoisted(() => {
  const state: {
    compiled: boolean;
    /** Batches posted to any thread. */
    posted: number;
    reply: (worker: EventEmitter, task: DrawWorkerTask) => void;
    spawned: {
      readonly options: { readonly execArgv: readonly string[] };
      readonly terminate: () => Promise<number>;
    }[];
  } = { compiled: false, posted: 0, reply: () => undefined, spawned: [] };

  return { threads: state };
});

vi.mock("node:worker_threads", async () => {
  const { EventEmitter: Emitter } = await import("node:events");

  /** A thread that answers each batch as `threads.reply` scripts, a tick later. */
  class FakeWorker extends Emitter {
    constructor(
      _entry: URL,
      readonly options: { readonly execArgv: readonly string[] },
    ) {
      super();
      threads.spawned.push(this);
    }

    readonly terminate = vi.fn<() => Promise<number>>().mockResolvedValue(0);

    postMessage(task: DrawWorkerTask): void {
      threads.posted += 1;
      setImmediate(() => {
        threads.reply(this, task);
      });
    }
  }

  return { Worker: FakeWorker };
});

vi.mock("node:url", async (importOriginal) => {
  const actual = await importOriginal<typeof NodeUrl>();

  return {
    ...actual,
    fileURLToPath: (url: string | URL) =>
      threads.compiled
        ? "/dist/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service.js"
        : actual.fileURLToPath(url),
  };
});

/** Pool options for in-process drawing: no threads, mocked collaborators. */
const MODULE_OPTIONS: TestingModuleOptions = {
  mocks: [DrawWorkerService, TileEnumerationService],
  providers: [{ provide: ConfigService, useValue: { get: () => 0 } }],
};

describe(DrawPoolService, () => {
  let service: DrawPoolService;
  let drawWorkerService: DrawWorkerService;
  let tileEnumerationService: TileEnumerationService;

  const shape = { columns: 2, rows: 3 };
  const first = createMock<MeanderRecord>({ code: "first" });
  const second = createMock<MeanderRecord>({ code: "second" });
  const item = (code: string): DrawWorkerItem => ({ code, isHardcoded: false });

  beforeAll(async () => {
    const built = await buildTestingModule(DrawPoolService, MODULE_OPTIONS);

    service = built.instance;
    drawWorkerService = built.mock(DrawWorkerService);
    tileEnumerationService = built.mock(TileEnumerationService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawPoolService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DrawPoolService);
  });

  describe("records", () => {
    /** Reads every batch a shape's draw hands back. */
    const drawn = async (
      items: readonly DrawWorkerItem[],
    ): Promise<(readonly MeanderRecord[])[]> => {
      const batches: (readonly MeanderRecord[])[] = [];

      for await (const batch of service.records(shape, items)) {
        batches.push(batch);
      }

      return batches;
    };

    it("measures the items in-process when configured with no workers", async () => {
      vi.mocked(drawWorkerService.records).mockReturnValue([first]);

      await expect(drawn([item("a")])).resolves.toStrictEqual([[first]]);
      expect(drawWorkerService.records).toHaveBeenCalledWith(shape, [
        item("a"),
      ]);
    });

    it("hands a shape back a batch at a time", async () => {
      vi.mocked(drawWorkerService.records)
        .mockReturnValueOnce([first])
        .mockReturnValueOnce([second]);
      const items = Array.from(
        { length: DRAW_POOL_BATCH_SIZE + 1 },
        (_item, index) => item(`${index}`),
      );

      await expect(drawn(items)).resolves.toStrictEqual([[first], [second]]);
      expect(drawWorkerService.records).toHaveBeenLastCalledWith(shape, [
        item(`${DRAW_POOL_BATCH_SIZE}`),
      ]);
    });
  });

  describe("codes", () => {
    it("spells the shape's orbit minima in-process when configured with no workers", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1, 2]);
      vi.mocked(drawWorkerService.codes).mockReturnValue(["a"]);
      const batches: (readonly string[])[] = [];

      for await (const batch of service.codes(shape)) batches.push(batch);

      expect(batches).toStrictEqual([["a"]]);
      expect(tileEnumerationService.orbitMinima).toHaveBeenCalledWith(3, 2);
      expect(drawWorkerService.codes).toHaveBeenCalledWith(shape, [1, 2]);
    });
  });

  describe("across worker threads", () => {
    let threaded: DrawPoolService;

    /** Minima filling `count` batches. */
    const minima = (count: number): number[] =>
      Array.from(
        { length: DRAW_POOL_BATCH_SIZE * count },
        (_mask, index) => index,
      );

    /** Reads every batch the threaded pool hands back for one shape. */
    const drawn = async (): Promise<(readonly string[])[]> => {
      const batches: (readonly string[])[] = [];

      for await (const batch of threaded.codes(shape)) {
        batches.push(batch);
      }

      return batches;
    };

    /** Answers each batch with its first mask as the one code. */
    const echo = (worker: EventEmitter, task: DrawWorkerTask): void => {
      worker.emit("message", {
        codes: ["masks" in task ? `${task.masks[0]}` : ""],
      });
    };

    beforeAll(async () => {
      const built = await buildTestingModule(DrawPoolService, {
        mocks: [DrawWorkerService],
        providers: [
          { provide: ConfigService, useValue: { get: () => 2 } },
          { provide: TileEnumerationService, useValue: tileEnumerationService },
        ],
      });

      threaded = built.instance;
    });

    afterEach(async () => {
      await threaded.close();
      threads.compiled = false;
      threads.posted = 0;
      threads.spawned.length = 0;
    });

    it("hands back the batches in order, though threads answer out of order", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue(minima(3));
      threads.reply = (worker, task) => {
        // The first thread answers last.
        setTimeout(
          () => echo(worker, task),
          threads.spawned.indexOf(worker as never) === 0 ? 5 : 0,
        );
      };

      await expect(drawn()).resolves.toStrictEqual([
        ["0"],
        [`${DRAW_POOL_BATCH_SIZE}`],
        [`${DRAW_POOL_BATCH_SIZE * 2}`],
      ]);
      expect(
        threads.spawned.map(({ options }) => options.execArgv),
      ).toStrictEqual([
        ["--import", "@swc-node/register/esm-register"],
        ["--import", "@swc-node/register/esm-register"],
      ]);
    });

    it.each([4, 40])(
      "holds no more than two batches a thread ahead of the writer, over %i batches",
      async (count) => {
        vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue(
          minima(count),
        );
        threads.reply = echo;
        const ahead: number[] = [];
        let written = 0;

        for await (const _batch of threaded.codes(shape)) {
          // A slow writer: every thread's answer is in before it moves on.
          for (let turn = 0; turn < 2; turn += 1) {
            await new Promise((resolve) => {
              setImmediate(resolve);
            });
          }
          ahead.push(threads.posted - written);
          written += 1;
        }

        expect(written).toBe(count);
        expect(Math.max(...ahead)).toBe(4);
      },
    );

    it("spawns compiled threads as plain JavaScript, without the SWC loader", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1]);
      threads.compiled = true;
      threads.reply = echo;
      await drawn();

      expect(
        threads.spawned.map(({ options }) => options.execArgv),
      ).toStrictEqual([[]]);
    });

    it("fails the draw run with the worker's own message when a thread cannot draw its batch", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue(minima(6));
      threads.reply = (worker) => {
        worker.emit("message", { error: "💥 the drawing broke" });
      };

      await expect(drawn()).rejects.toThrow(
        new DrawWorkerError("💥 the drawing broke"),
      );
    });

    it("fails the draw run with the thread's error when a thread dies, however many batches follow", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue(minima(6));
      threads.reply = (worker) => {
        worker.emit("error", new Error("💥 the thread died"));
      };

      await expect(drawn()).rejects.toThrow("💥 the thread died");
    });

    it("fails the draw run when a thread exits without an error", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1]);
      threads.reply = (worker) => {
        worker.emit("exit", 1);
      };

      await expect(drawn()).rejects.toThrow(/exited/u);
    });

    it("fails the next batch sent to a thread that died while idle", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1]);
      threads.reply = echo;
      await drawn();
      (threads.spawned[0] as unknown as EventEmitter).emit(
        "error",
        new Error("💥 the idle thread died"),
      );
      threads.posted = 0;

      await expect(drawn()).rejects.toThrow("💥 the idle thread died");
      expect(threads.posted).toBe(0);
    });

    it("fails the draw run when a thread answers a task for Codes with rows", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1]);
      threads.reply = (worker) => {
        worker.emit("message", { records: [] });
      };

      await expect(drawn()).rejects.toThrow("wrong kind of batch");
    });

    it("fails the draw run when a thread answers a task for rows with Codes", async () => {
      threads.reply = (worker) => {
        worker.emit("message", { codes: [] });
      };

      await expect(threaded.records(shape, [item("a")]).next()).rejects.toThrow(
        "wrong kind of batch",
      );
    });

    it("ends its threads with the application", async () => {
      vi.mocked(tileEnumerationService.orbitMinima).mockReturnValue([1]);
      threads.reply = echo;
      await drawn();

      const [spawned] = threads.spawned;

      await threaded.onModuleDestroy();

      expect(spawned?.terminate).toHaveBeenCalledTimes(1);
    });
  });
});
