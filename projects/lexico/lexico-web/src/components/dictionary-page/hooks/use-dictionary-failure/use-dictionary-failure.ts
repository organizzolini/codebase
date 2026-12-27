import { createElement } from "react";

import { ApiError } from "@codebase/presentation";

import { DefaultsLink } from "../../components/defaults-link/defaults-link";

import type { UseDictionaryFailureResult } from "./use-dictionary-failure.types";
import type { QueryFailureDescription } from "@codebase/presentation";

// 🧩 Hook

/**
 * Words a failed dictionary read and offers a way back.
 */
export function useDictionaryFailure(): UseDictionaryFailureResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { describeFailure };
}

// 🔏 Private Functions

/** A slug the API does not know offers the way back to the defaults. */
function describeFailure(error: Error): QueryFailureDescription | undefined {
  return error instanceof ApiError && error.code === "NOT_FOUND"
    ? { action: createElement(DefaultsLink), title: "Not found" }
    : undefined;
}
