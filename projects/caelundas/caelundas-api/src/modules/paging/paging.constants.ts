import { z } from "zod";

// ♟️ Constants

/** How many top-level rows a page holds when a query names no page. */
export const DEFAULT_PAGE_SIZE = 100;

/** The most top-level rows one page may hold. */
export const MAXIMUM_PAGE_SIZE = 1000;

/** One page as a query names it: its place from 1 and its size. */
export const pageSchema = z.object({
  number: z.number().int().min(1),
  size: z.number().int().min(1).max(MAXIMUM_PAGE_SIZE),
});
