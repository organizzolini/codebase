import { z } from "zod";

// ♟️ Constants

/** The pending-write channel LangGraph records a failed task under. */
export const ERROR_CHANNEL = "__error__";

/** Channels that are LangGraph's own bookkeeping: the entry point and a pending node's trigger. */
export const PENDING_CHANNEL_PATTERN = /^(?:__start__|branch:to:.*)$/u;

/** What a recorded error carries. */
export const errorWriteSchema = z.object({ message: z.string() });

/** A channel's value when it holds a list. */
export const messageListSchema = z.array(z.unknown());

/** No thread has the id asked for. */
export class ThreadNotFoundError extends Error {
  constructor(threadId: string) {
    super(`No thread has the id ${threadId}`);
    this.name = "ThreadNotFoundError";
  }
}
