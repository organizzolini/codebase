import * as z from "zod/mini";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the API answered with instead of data. */
export class ApiError extends Error {
  constructor(message: string, code: string | undefined, status?: number) {
    super(message);
    this.code = code;
    this.name = "ApiError";
    this.status = status;
  }

  /** The code the API gave, such as `NOT_FOUND`. */
  readonly code: string | undefined;

  /** The HTTP status of the answer, when one arrived. */
  readonly status: number | undefined;
}

/** How long a read of one path waits for others alike. */
export const BATCH_MILLISECONDS = 5;

/** The most bytes of one batch: an API takes 100 KB. */
export const MAXIMUM_BATCH_BYTES = 90_000;

/** The most paths of one batch, as an API takes. */
export const MAXIMUM_BATCH_PATHS = 32;

/** The most rows several paths' pages hold, as an API answers. */
export const MAXIMUM_BATCH_ROWS = 25_000;

/** The statuses a gateway answers while the API is down or restarting. */
export const UNAVAILABLE_STATUSES: ReadonlySet<number> = new Set([
  502, 503, 504,
]);

/** How long the query client keeps a read nothing uses. */
export const KEPT_READ_MILLISECONDS = 30 * 60_000;

/** How often a read that may pass is sent again. */
export const MAXIMUM_RETRIES = 2;

/** Validates a GraphQL response envelope. */
export const responseSchema = z.object({
  data: z.optional(z.unknown()),
  errors: z.optional(
    z.array(
      z.object({
        extensions: z.optional(z.object({ code: z.optional(z.string()) })),
        message: z.string(),
      }),
    ),
  ),
});

/** Reads a root field's list, one answer a path. */
export const answersSchema = z.array(z.unknown());

/** Validates that an answer's data is there to read. */
export const dataSchema = z.record(z.string(), z.unknown());

/** Reads the page's size from a query's variables. */
export const pageSizeSchema = z.object({
  query: z.object({ pagination: z.object({ size: z.number() }) }),
});

/** Validates the variables of a read of one path. */
export const pathVariablesSchema = z.object({
  paths: z.tuple([z.array(z.string())]),
});
