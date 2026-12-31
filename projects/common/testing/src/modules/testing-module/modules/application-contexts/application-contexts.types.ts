import type { INestApplicationContext } from "@nestjs/common";

// 🏷️ Types

/** Counts of the Nest application contexts a test's code used. */
export interface ApplicationContexts {
  /** How many contexts were closed. */
  readonly closed: () => number;
  /** How many contexts were booted. */
  readonly opened: () => number;
}

/** The part of `NestFactory` that boots a context. */
export interface ContextFactory<Boot extends unknown[]> {
  createApplicationContext: (...boot: Boot) => Promise<INestApplicationContext>;
}
