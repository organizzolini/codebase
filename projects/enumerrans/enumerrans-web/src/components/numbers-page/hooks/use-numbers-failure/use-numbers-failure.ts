import { createElement } from "react";

import { ApiError } from "@codebase/presentation";

import { DefaultsLink } from "../../components/defaults-link/defaults-link";

import type { UseNumbersFailureResult } from "./use-numbers-failure.types";
import type { QueryFailureDescription } from "@codebase/presentation";

// 🧩 Hook

/**
 * Words an unknown number read and offers a way back.
 */
export function useNumbersFailure(): UseNumbersFailureResult {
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
