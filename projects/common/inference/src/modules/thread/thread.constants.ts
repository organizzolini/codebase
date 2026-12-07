import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The pending-write channel LangGraph records a failed task under. */
export const ERROR_CHANNEL = "__error__";

/** A pending-trigger channel, naming the node it will run. */
export const TRIGGER_CHANNEL_PATTERN = /^branch:to:(?<node>.+)$/u;

/** The channel that holds the entry point until the first step runs. */
export const START_CHANNEL = "__start__";

/** LangGraph's own bookkeeping channels: entry point and pending triggers. */
export const PENDING_CHANNEL_PATTERN = /^(?:__start__|branch:to:.*)$/u;

/** The texts a thread can be written as. */
export const THREAD_FORMATS = ["json", "markdown"] as const;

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
