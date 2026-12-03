import { z } from "zod";

// ♟️ Constants

export const corpusScriptorumTreeNodeSchema = z.object({
  path: z.string(),
  type: z.string(),
});

export const corpusScriptorumTreeResponseSchema = z.object({
  tree: z.array(corpusScriptorumTreeNodeSchema),
});
