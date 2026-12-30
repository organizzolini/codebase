import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reads comma-separated origins from the environment, which may omit them. */
export const corsOriginsSchema = (
  defaultOrigins = "",
): z.ZodType<string[], string | undefined> =>
  z
    .string()
    .default(defaultOrigins)
    .transform((origins) =>
      origins
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    );
