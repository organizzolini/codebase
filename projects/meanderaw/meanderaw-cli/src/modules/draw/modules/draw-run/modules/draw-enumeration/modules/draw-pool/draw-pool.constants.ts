// 🔐 Private Constants

// 🔑 Public Constants

/** Meanders per thread batch; keeps every worker busy. */
export const DRAW_POOL_BATCH_SIZE = 1024;

/** Batches sent to a thread and not yet written: what bounds a draw's memory. */
export const DRAW_POOL_BATCHES_PER_THREAD = 2;

// 🚨 Errors

/**
 * Thrown when a draw run worker thread could not draw a batch, naming the
 * worker's own message — the worker posts its failure back rather than
 * dying, so the draw run fails loudly instead of waiting on a reply that never
 * comes.
 */
export class DrawWorkerError extends Error {
  constructor(message: string) {
    super(`a draw run worker could not draw its batch: ${message}`);
    this.name = "DrawWorkerError";
  }
}
