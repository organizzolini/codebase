import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Whether a leaf triggers an action directly with no checkbox or radio.
 */
export const PLAIN_ACTION = z.object({ action: z.boolean() });

/**
 * Whether a branch only opens, with no ellipsis.
 */
export const PLAIN_BRANCH = z.object({ plain: z.boolean() });

/**
 * Whether a branch is purely structural and never receives a cascade checkbox.
 */
export const PLAIN_FOLDER = z.object({ folder: z.boolean() });
