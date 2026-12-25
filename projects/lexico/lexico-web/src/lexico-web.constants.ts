// Only `zod/mini` may be imported here: `vite.config.mts` loads this file in Node.
import * as z from "zod/mini";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Where the lexico API serves GraphQL when `VITE_LEXICO_API_URL` is not set.
 */
export const DEFAULT_LEXICO_API_URL = "http://localhost:5003/graphql";

/** The address `VITE_LEXICO_API_URL` gives, else the default. */
export const lexicoApiUrlSchema = z._default(
  z.url({
    error: "VITE_LEXICO_API_URL must be an http or https address.",
    protocol: /^https?$/u,
  }),
  DEFAULT_LEXICO_API_URL,
);

/** Milliseconds a new page is read before its spinner shows. */
export const PENDING_DELAY = 1000;
