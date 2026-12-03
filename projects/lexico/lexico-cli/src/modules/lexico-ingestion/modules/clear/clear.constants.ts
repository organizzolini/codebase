import { z } from "zod";

// 🔏 Private Constants

// 🌎 Public Constants

export const clearPromptResponseSchema = z.object({
  dictionary: z.boolean().optional(),
  literature: z.boolean().optional(),
});
