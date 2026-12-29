import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the GitHub trees API answers with. */
export const repositoryTreeSchema = z.object({
  tree: z.array(z.object({ path: z.string(), type: z.string() })),
});
