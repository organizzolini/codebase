import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";

import { Inject, Injectable, type OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { TileEnumerationService } from "../../../../../../../enumeration/tile-enumeration.service";

import {
  DRAW_POOL_BATCH_SIZE,
  DRAW_POOL_BATCHES_PER_THREAD,
  DrawWorkerError,
} from "./draw-pool.constants";
import { DrawWorkerService } from "./modules/draw-worker/draw-worker.service";

import type { Environment } from "../../../../../../../enumeration/enumeration.types";
import type {
  DrawPoolThread,
  DrawWorkerItem,
  DrawWorkerReply,
  DrawWorkerTask,
} from "./draw-pool.types";
import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";

/**
 * Spells and measures a shape's meanders across worker threads, answering in batch order.
 *
 * Threads live for the whole draw run; {@link close} ends them.
 * With no workers configured, the same service runs in-process.
 */
@Injectable()
export class DrawPoolService implements OnModuleDestroy {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DrawWorkerService)
    private readonly drawWorkerService: DrawWorkerService,
    @Inject(TileEnumerationService)
    private readonly tileEnumerationService: TileEnumerationService,
    @Inject(ConfigService)
    configService: ConfigService<Environment>,
  ) {
    this.workerCount = configService.get<number>("DRAW_WORKERS", 0);
  }

  // 🔐 Private Fields

  /** The live threads, each spawned by the first batch that needs it. */
  private threads: DrawPoolThread[] = [];

  /** Threads per draw, from `DRAW_WORKERS`; zero draws in-process. */
  private readonly workerCount: number;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Cuts a shape's work into the batches a thread takes at once. */
  private batchesOf<Item>(items: readonly Item[]): Item[][] {
    const batches: Item[][] = [];

    for (let start = 0; start < items.length; start += DRAW_POOL_BATCH_SIZE) {
      batches.push(items.slice(start, start + DRAW_POOL_BATCH_SIZE));
    }

    return batches;
  }

  /** Sends each task, returning the replies still to be awaited. */
  private dispatch(
    tasks: readonly DrawWorkerTask[],
    first: number,
  ): Promise<DrawWorkerReply>[] {
    return tasks.map(async (task, offset) => {
      const reply = this.send(task, first + offset);
      // Awaited in turn; until then a failure must not go unhandled.
      void Promise.allSettled([reply]);

      return reply;
    });
  }

  /**
   * One thread. Under source it needs the `start` target's SWC loader again.
   * Its failure rejects every reply owed.
   */
  private hire(): DrawPoolThread {
    const extension = path.extname(fileURLToPath(import.meta.url));
    const entry = new URL(
      `../../../../../../../../worker${extension}`,
      import.meta.url,
    );
    const execArgv =
      extension === ".ts"
        ? ["--import", "@swc-node/register/esm-register"]
        : [];
    const thread: DrawPoolThread = {
      failure: undefined,
      owed: [],
      worker: new Worker(entry, { execArgv }),
    };
    const fail = (error: Error): void => {
      thread.failure ??= error;

      for (const reply of thread.owed.splice(0)) reply.reject(thread.failure);
    };

    thread.worker.on("error", fail);
    thread.worker.on("exit", (code) => {
      fail(new DrawWorkerError(`it exited with code ${code}`));
    });
    thread.worker.on("message", (reply: DrawWorkerReply) => {
      thread.owed.shift()?.resolve(reply);
    });

    return thread;
  }

  /** The `index`-th task's answer, from the thread whose turn it is. */
  private async send(
    task: DrawWorkerTask,
    index: number,
  ): Promise<DrawWorkerReply> {
    const thread = (this.threads[index % this.workerCount] ??= this.hire());

    if (thread.failure !== undefined) throw thread.failure;

    return new Promise((resolve, reject) => {
      thread.owed.push({ reject, resolve });
      thread.worker.postMessage(task);
    });
  }

  /**
   * Answers each task in order, holding at most {@link DRAW_POOL_BATCHES_PER_THREAD}
   * per thread unread, however slow the reader or many the tasks.
   */
  private async *stream(
    tasks: readonly DrawWorkerTask[],
  ): AsyncGenerator<DrawWorkerReply> {
    const window = this.workerCount * DRAW_POOL_BATCHES_PER_THREAD;
    const pending: Promise<DrawWorkerReply>[] = [];
    let sent = 0;
    const sendMore = (): void => {
      const next = tasks.slice(sent, sent + window - pending.length);
      pending.push(...this.dispatch(next, sent));
      sent += next.length;
    };

    try {
      sendMore();

      for (
        let oldest = pending.shift();
        oldest !== undefined;
        oldest = pending.shift()
      ) {
        const reply = await oldest;

        if ("error" in reply) throw new DrawWorkerError(reply.error);

        yield reply;
        sendMore();
      }
    } finally {
      await Promise.allSettled(pending);
    }
  }

  // 🌎 Public Methods

  /** Ends every thread the pool spawned; the next batch spawns fresh ones. */
  async close(): Promise<void> {
    const threads = this.threads;

    this.threads = [];
    await Promise.all(threads.map(async ({ worker }) => worker.terminate()));
  }

  /** The Codes of one shape's enumerated meanders, one per symmetry class. */
  async *codes(shape: MeanderShape): AsyncGenerator<readonly string[]> {
    const masks = this.tileEnumerationService.orbitMinima(
      shape.rows,
      shape.columns,
    );
    const batches = this.batchesOf(masks);

    if (this.workerCount === 0) {
      for (const batch of batches) {
        yield this.drawWorkerService.codes(shape, batch);
      }

      return;
    }

    const tasks = batches.map((batch) => ({ masks: batch, shape }));

    for await (const reply of this.stream(tasks)) {
      if (!("codes" in reply)) {
        throw new DrawWorkerError("it answered with the wrong kind of batch");
      }

      yield reply.codes;
    }
  }

  /** Ends the pool's threads with the application, so none outlives it. */
  async onModuleDestroy(): Promise<void> {
    await this.close();
  }

  /** One shape's meanders as database rows, in the order the items were given. */
  async *records(
    shape: MeanderShape,
    items: readonly DrawWorkerItem[],
  ): AsyncGenerator<readonly MeanderRecord[]> {
    const batches = this.batchesOf(items);

    if (this.workerCount === 0) {
      for (const batch of batches) {
        yield this.drawWorkerService.records(shape, batch);
      }

      return;
    }

    const tasks = batches.map((batch) => ({ items: batch, shape }));

    for await (const reply of this.stream(tasks)) {
      if (!("records" in reply)) {
        throw new DrawWorkerError("it answered with the wrong kind of batch");
      }

      yield reply.records;
    }
  }
}
