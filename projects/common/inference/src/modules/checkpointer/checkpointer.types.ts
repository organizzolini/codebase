import type { RunnableConfig } from "@langchain/core/runnables";

// 🏷️ Types

/** The slice of `ConfigService` the checkpointer reads. */
export interface CheckpointerConfiguration {
  get: (key: string) => unknown;
}

/** What `CheckpointerModule.forRoot` is given: the application's Postgres project. */
export interface CheckpointerModuleOptions {
  /** Names the `<PROJECT>_POSTGRES_*` variables to connect with. */
  readonly project: string;
}

/** Event hooks on the saver's `pg.Pool`. */
export interface PoolEmitter {
  readonly listenerCount: (eventName: string) => number;
  readonly on: (eventName: string, listener: () => void) => unknown;
}

/** A new thread: its id and the config to invoke with. */
export interface ThreadStart {
  /** Holds `configurable.thread_id` and the metadata every checkpoint of the thread keeps. */
  readonly configuration: RunnableConfig;
  readonly threadId: string;
}
