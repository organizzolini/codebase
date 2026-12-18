import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * What a tag option carries: how far beneath its root it sits.
 */
export const OPTION_DEPTH = z.object({ depth: z.number().int().min(0) });

/** The prefix of a row that adds a rule. */
export const ADD_FIELD_PREFIX = "add|";

/** The separator between a field's id and a value. */
export const VALUE_SEPARATOR = "|";

/**
 * The one choice of combining rules: every one of them must hold.
 */
export const COMBINATOR = "and";

/**
 * The Tag row, holding the tag roots, which only opens.
 */
export const TAG_PARENT_VALUE = `field${VALUE_SEPARATOR}tag:*`;

/** The note a tag option carries. */
export const TAG_NOTE = z.object({ note: z.string() });

/** Whether a tag option is a folder, which only opens. */
export const TAG_FOLDER = z.object({ folder: z.boolean() });

/** The other parents a tag listed under several carries. */
export const TAG_ALSO_UNDER = z.object({ alsoUnder: z.array(z.string()) });

/** The folder flag and tag name carried onto a menu node. */
export const TAG_NODE_DATA = z.object({
  folder: z.boolean().optional(),
  name: z.string().optional(),
});
