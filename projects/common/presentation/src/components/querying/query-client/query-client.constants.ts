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

/** Validates that an answer's data is there to read. */
export const dataSchema = z.record(z.string(), z.unknown());
