import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows a page holds by default; mirrors the web's DEFAULT_PAGE_SIZE. */
export const DEFAULT_PAGE_SIZE = 100;

/** The most groups one page may hold: each is small, as an event is not. */
export const MAXIMUM_GROUP_PAGE_SIZE = 25_000;

/** The most events one page may hold. */
export const MAXIMUM_PAGE_SIZE = 1000;

/** The most events the pages of several paths hold, each read by its id. */
export const MAXIMUM_PATHS_EVENTS = 3200;

/** One page as a query names it: its place from 1 and its size. */
export const pageSchema = z.object({
  page: z.number().int().min(1),
  size: z.number().int().min(1),
});
