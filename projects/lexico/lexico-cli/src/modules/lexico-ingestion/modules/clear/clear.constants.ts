import { z } from "zod";

// ♟️ Constants

export const clearPromptResponseSchema = z.object({
  dictionary: z.boolean().optional(),
  literature: z.boolean().optional(),
});
