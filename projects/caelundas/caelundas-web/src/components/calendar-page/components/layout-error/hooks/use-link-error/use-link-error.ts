import { ZodError } from "zod";

import type { UseLinkErrorResult } from "./use-link-error.types";

// 🧩 Hook

/**
 * Reads where a failed load's link is wrong.
 */
export function useLinkError(error: unknown): UseLinkErrorResult {
  // 🪝 Hooks

  // 🏗 Setup
  const fault = describeLinkError(error);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fault };
}

// 🔏 Private Functions

/** Where a link is wrong and why; nothing for another failure. */
function describeLinkError(error: unknown): string | undefined {
  // The router wraps what refused a link; the API's own failures carry no cause.
  if (!(error instanceof Error && error.cause instanceof ZodError)) {
    return undefined;
  }

  const reasons: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { message, path } of error.cause.issues) {
    const [parameter] = path;

    reasons.push(
      parameter === undefined ? message : `${String(parameter)}: ${message}`,
    );
  }

  return reasons.join("\n");
}
