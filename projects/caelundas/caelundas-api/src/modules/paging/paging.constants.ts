import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows a page holds by default; mirrors the web's DEFAULT_PAGE_SIZE. */
export const DEFAULT_PAGE_SIZE = 100;

/** The most top-level rows one page may hold. */
export const MAXIMUM_PAGE_SIZE = 1000;

/** One page as a query names it: its place from 1 and its size. */
export const pageSchema = z.object({
  flat: z
    .boolean()
    .nullish()
    .transform((value) => (value === null ? undefined : value)),
  number: z.number().int().min(1),
  size: z.number().int().min(1).max(MAXIMUM_PAGE_SIZE),
});
