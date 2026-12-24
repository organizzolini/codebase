import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The folder flag carried onto a menu node. */
export const TAG_NODE_DATA = z.object({
  folder: z.boolean().optional(),
});

/** A heading's or section's folder value, in any menu. */
export const SECTION_FOLDER = /^(by:)?(heading|section):/u;
