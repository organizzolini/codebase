import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The section a tag option sits in.
 */
export const OPTION_SECTION = z.object({ section: z.string() });

/** The prefix of a row that adds a rule. */
export const ADD_FIELD_PREFIX = "add|";

/** The separator between a field's id and a value. */
export const VALUE_SEPARATOR = "|";

/**
 * The one choice of combining rules: every one of them must hold.
 */
export const COMBINATOR = "and";

/** The note a tag option carries. */
export const TAG_NOTE = z.object({ note: z.string() });
