import * as z from "zod/mini";

import { getLibraryInputSchema } from "../library-grid/library-grid-api.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Children the tree asks for at a time. */
export const LIBRARY_CHILDREN_PAGE_SIZE = 100;

/** The most numbered buttons one range holds before a long run splits into ranges. */
export const LIBRARY_RANGE_SIZE = 20;

/** Works the tree asks for at a time, as many as a card holds. */
export const LIBRARY_WORKS_PAGE_SIZE = 50;

/** Validates what getLibraryChildren is called with. */
export const getLibraryChildrenInputSchema = z.object({
  page: z.int().check(z.positive()),
  parentTextId: z.string().check(z.minLength(1)),
  search: z.string(),
});

/** Validates what getLibraryWorks is called with: the library's own page, for one author. */
export const getLibraryWorksInputSchema = z.extend(getLibraryInputSchema, {
  authorId: z.string().check(z.minLength(1)),
});
