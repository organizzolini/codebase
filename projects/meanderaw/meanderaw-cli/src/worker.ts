import "reflect-metadata";
import { parentPort } from "node:worker_threads";

import { NestFactory } from "@nestjs/core";

import { WORKER_CONTEXT_OPTIONS } from "./meanderaw-cli.constants";
import { DrawWorkerModule } from "./modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.module";
import { DrawWorkerService } from "./modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service";

import type {
  DrawWorkerReply,
  DrawWorkerTask,
} from "./modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.types";

/**
 * Entry point of one worker thread: boots `DrawWorkerModule`, then draws each
 * batch sent to it. Failures are posted, not thrown.
 */
async function bootstrap(): Promise<void> {
  const port = parentPort;

  if (port === null) {
    throw new Error("src/worker.ts runs only as a worker thread");
  }

  const context = await NestFactory.createApplicationContext(
    DrawWorkerModule,
    WORKER_CONTEXT_OPTIONS,
  );
  const drawWorkerService = context.get(DrawWorkerService);

  port.on("message", (task: DrawWorkerTask) => {
    let reply: DrawWorkerReply;

    try {
      reply =
        "masks" in task
          ? { codes: drawWorkerService.codes(task.shape, task.masks) }
          : { records: drawWorkerService.records(task.shape, task.items) };
    } catch (error) {
      reply = { error: error instanceof Error ? error.message : String(error) };
    }

    port.postMessage(reply);
  });
}

await bootstrap();
