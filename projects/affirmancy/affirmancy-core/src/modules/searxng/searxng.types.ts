import type { searxngEnvironmentSchema } from "../research/research.constants";
import type { z } from "zod";

// 🏷️ Types

/** The slice of `ConfigService` this module reads. */
export interface SearxngConfiguration {
  getOrThrow: (key: keyof z.infer<typeof searxngEnvironmentSchema>) => string;
}

/** One result of a search, in the order SearxNG ranked it. */
export interface SearxngResult {
  /** Place in the answer, from 1. */
  readonly position: number;
  /** The title the search engine gave the page, empty when it gave none. */
  readonly title: string;
  readonly url: string;
}
