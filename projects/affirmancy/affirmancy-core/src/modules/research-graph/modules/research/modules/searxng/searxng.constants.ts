import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The host the compose stack publishes SearxNG on (`SEARXNG_BASE_URL` there). */
export const SEARXNG_DEFAULT_HOST = "http://localhost:8889";

/** The environment the research module reads: where SearxNG answers. */
export const searxngEnvironmentSchema = z.object({
  SEARXNG_HOST: z.url().default(SEARXNG_DEFAULT_HOST),
});

/** The command that starts the SearxNG container. */
export const SEARXNG_START_COMMAND = "nx run infrastructure:searxng:up";

/** How many results of a search are read. */
export const SEARXNG_RESULT_COUNT = 12;

/** How long the reachability check waits for any answer. */
export const SEARXNG_PROBE_TIMEOUT_MILLISECONDS = 3000;

/** How long a search may take: the engines behind it answer slowly. */
export const SEARXNG_SEARCH_TIMEOUT_MILLISECONDS = 30_000;

/** The part of SearxNG's JSON answer that is read. */
export const searxngAnswerSchema = z.object({
  results: z.array(
    z.object({
      title: z.string().optional(),
      url: z.string(),
    }),
  ),
});

/** SearxNG accepted the connection but did not answer in time: it is up, only slow. */
export class SearxngTimeoutError extends Error {
  constructor(url: string, timeoutMilliseconds: number) {
    super(
      `SearxNG did not answer ${url} within ${timeoutMilliseconds / 1000} seconds; it may be busy or its search engines slow`,
    );
    this.name = "SearxngTimeoutError";
  }
}

/** SearxNG is not answering where it should: the message names the fix. */
export class SearxngUnreachableError extends Error {
  constructor(host: string, cause: unknown) {
    const reason = SearxngUnreachableError.describe(cause);

    super(
      `SearxNG is not reachable at ${host} (${reason}). Start it with: ${SEARXNG_START_COMMAND}`,
      { cause },
    );
    this.name = "SearxngUnreachableError";
  }

  /** The reason a connection failed: the cause's message when the error wraps one. */
  private static describe(cause: unknown): string {
    if (cause instanceof Error && cause.cause instanceof Error) {
      return cause.cause.message;
    }

    return cause instanceof Error ? cause.message : String(cause);
  }
}
