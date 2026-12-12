// 🔐 Private Constants

// 🔑 Public Constants

/** Threads of one command and arguments the lookup reads, newest first. */
export const GRAPH_RUN_THREAD_LIMIT = 100;

/** The node that runs one batch and loops. */
export const BATCH_NODE = "run-batch";

/** Steps beyond the budget the graph needs to start and finish. */
export const RECURSION_HEADROOM = 10;
