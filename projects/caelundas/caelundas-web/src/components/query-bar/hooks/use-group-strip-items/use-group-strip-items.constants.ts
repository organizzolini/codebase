import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The folder flag and tag name carried onto a menu node. */
export const TAG_NODE_DATA = z.object({
  folder: z.boolean().optional(),
  name: z.string().optional(),
});
