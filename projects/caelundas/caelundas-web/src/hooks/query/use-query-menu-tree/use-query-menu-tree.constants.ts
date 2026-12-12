import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Whether a branch only opens, with no ellipsis.
 */
export const PLAIN_BRANCH = z.object({ plain: z.boolean() });
