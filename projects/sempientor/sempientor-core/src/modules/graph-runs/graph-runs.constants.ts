// 🔐 Private Constants

// 🔑 Public Constants

/** Lines per batch of a file command, which bounds the rework a crash costs. */
export const LINE_BATCH_SIZE = 500;

/** The byte that ends a line. */
export const NEWLINE = 0x0a;

/** Threads of one command and arguments the lookup reads, newest first. */
export const GRAPH_RUN_THREAD_LIMIT = 100;

/** The node that runs one batch and loops. */
export const BATCH_NODE = "run-batch";

/** Steps beyond the budget the graph needs to start and finish. */
export const RECURSION_HEADROOM = 10;

/** The budget is spent, so the invocation stops with its thread unfinished. */
export class BudgetSpentError extends Error {
  constructor() {
    super("The invocation budget is spent");
    this.name = "BudgetSpentError";
  }
}
