import {
  ERROR_CHANNEL,
  errorWriteSchema,
  messageListSchema,
  PENDING_CHANNEL_PATTERN,
  START_CHANNEL,
  TRIGGER_CHANNEL_PATTERN,
} from "./thread.constants";

import type { ThreadStatus } from "./thread.types";
import type { CheckpointTuple } from "@langchain/langgraph";

// 🌎 Public Functions

/** The failed task's message, if the checkpoint has a recorded error. */
export function errorMessageOf(tuple: CheckpointTuple): string | undefined {
  const error = (
    tuple.pendingWrites?.find(([, channel]) => channel === ERROR_CHANNEL) ?? []
  )[2];
  const parsed = errorWriteSchema.safeParse(error);

  return parsed.success ? parsed.data.message : undefined;
}

/** A value as a fenced block, the fence longer than any run of backticks inside; text as it is, anything else as JSON. */
export function fenced(value: unknown): string {
  const [language, text] =
    typeof value === "string"
      ? ["text", value]
      : ["json", JSON.stringify(value ?? null, undefined, 2)];
  const longestRun = Math.max(
    0,
    ...(text.match(/`+/gu) ?? []).map((run) => run.length),
  );
  const fence = "`".repeat(Math.max(3, longestRun + 1));

  return `${fence}${language}\n${text}\n${fence}`;
}

/** True when a node is still waiting to run at this checkpoint. */
export function hasNextTask(tuple: CheckpointTuple): boolean {
  return Object.keys(tuple.checkpoint.channel_values).some((channel) =>
    PENDING_CHANNEL_PATTERN.test(channel),
  );
}

/** The messages the checkpoint added to the channel beyond the `seen` before it; none without a channel. */
export function messagesAddedAt(
  tuple: CheckpointTuple,
  channel: string | undefined,
  seen: number,
): unknown[] {
  return channel === undefined
    ? []
    : messagesFrom(tuple.checkpoint.channel_values[channel]).slice(seen);
}

/** A channel's value as a list, empty when it is not one. */
export function messagesFrom(value: unknown): unknown[] {
  const parsed = messageListSchema.safeParse(value);

  return parsed.success ? parsed.data : [];
}

/** The nodes the checkpoint was waiting to run, which are the nodes of the step after it. */
export function nodesWaitingAt(tuple: CheckpointTuple | undefined): string[] {
  return Object.keys(tuple?.checkpoint.channel_values ?? {}).flatMap(
    (channel) =>
      channel === START_CHANNEL
        ? [START_CHANNEL]
        : (TRIGGER_CHANNEL_PATTERN.exec(channel)?.groups?.["node"] ?? []),
  );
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

// 🔏 Private Functions
