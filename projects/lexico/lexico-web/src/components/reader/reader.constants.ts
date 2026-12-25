import * as z from "zod/mini";

import type { FontSize } from "./reader.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most lines one reader request asks the API for. */
export const READER_PAGE_SIZE = 50;

/** Far above the longest read measured: 13 seconds, for a whole text. */
export const TEXT_TIME_LIMIT = 60_000;

/** Browser storage key holding the chosen font size. */
export const FONT_SIZE_KEY = "lexico-reader-font-size";

/** The font size a reader starts with. */
export const DEFAULT_FONT_SIZE: FontSize = "medium";

/** The sizes in order from smallest to largest. */
export const FONT_SIZES: readonly FontSize[] = ["small", "medium", "large"];

/** The class each font size applies to the text. */
export const FONT_SIZE_CLASSES: Readonly<Record<FontSize, string>> = {
  large: "text-2xl",
  medium: "text-lg",
  small: "text-base",
};

/** Validates the search parameters the reader's URL carries. */
export const readerSearchSchema = z.object({
  line: z.optional(
    z.coerce.number().check(z.refine(Number.isInteger), z.nonnegative()),
  ),
});
