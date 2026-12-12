import { createServerFn as createServerFunction } from "@tanstack/react-start";
import * as z from "zod/mini";

import { findText } from "./reader.utilities";

import type { ReaderText } from "./reader.types";

// 🔐 Private Constants

/** The most lines one reader request asks the API for. */
const READER_PAGE_SIZE = 50;

// 🔑 Public Constants

/** Validates what getText is called with. */
export const getTextInputSchema = z.object({
  after: z.optional(z.string()),
  line: z.optional(z.int().check(z.nonnegative())),
  slug: z.string(),
});

/** Validates the search parameters the reader's URL carries. */
export const readerSearchSchema = z.object({
  line: z.optional(
    z.coerce.number().check(z.refine(Number.isInteger), z.nonnegative()),
  ),
});

/**
 * Reads one text with a page of its lines, for the reader.
 */
export const getText = createServerFunction({ method: "GET" })
  .validator(getTextInputSchema)
  .handler(async ({ data }): Promise<null | ReaderText> =>
    findText(data, READER_PAGE_SIZE),
  );
