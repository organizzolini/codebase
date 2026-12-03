import {
  ERROR_CHANNEL,
  errorWriteSchema,
  messageListSchema,
  PENDING_CHANNEL_PATTERN,
} from "./thread-history.constants";

import type { ThreadStatus } from "./thread-history.types";
import type { CheckpointTuple } from "@langchain/langgraph";

// 🌎 Utilities

/** The failed task's message, if the checkpoint has a recorded error. */
export function errorMessageOf(tuple: CheckpointTuple): string | undefined {
  const error = (
    tuple.pendingWrites?.find(([, channel]) => channel === ERROR_CHANNEL) ?? []
  )[2];
  const parsed = errorWriteSchema.safeParse(error);

  return parsed.success ? parsed.data.message : undefined;
}

/** True when a node is still waiting to run at this checkpoint. */
export function hasNextTask(tuple: CheckpointTuple): boolean {
  return Object.keys(tuple.checkpoint.channel_values).some((channel) =>
    PENDING_CHANNEL_PATTERN.test(channel),
  );
}

/** A channel's value as a list, empty when it is not one. */
export function messagesFrom(value: unknown): unknown[] {
  const parsed = messageListSchema.safeParse(value);

  return parsed.success ? parsed.data : [];
}

/** The state without LangGraph's own channels. */
export function stateValuesOf(tuple: CheckpointTuple): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(tuple.checkpoint.channel_values).filter(
      ([channel]) => !PENDING_CHANNEL_PATTERN.test(channel),
    ),
  );
}

/**
 * `failed` when a task's error was recorded, `completed` when nothing is left
 * to run, otherwise `incomplete`: a process that stopped mid-run.
 */
export function statusOf(tuple: CheckpointTuple): ThreadStatus {
  if (errorMessageOf(tuple) !== undefined) {
    return "failed";
  }

  return hasNextTask(tuple) ? "incomplete" : "completed";
}
