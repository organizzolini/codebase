import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most comments GitHub lists on one page. */
export const COMMENTS_PER_PAGE = 100;

/** What is read of one page of a pull request's comments. */
export const commentsSchema = z.array(
  z.object({
    body: z.string().nullish(),
    id: z.number(),
    user: z.object({ login: z.string() }).nullable(),
  }),
);
