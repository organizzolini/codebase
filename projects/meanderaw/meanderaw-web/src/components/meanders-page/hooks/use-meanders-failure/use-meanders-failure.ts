import { createElement } from "react";

import { ApiError } from "@codebase/presentation";

import { DefaultsLink } from "../../components/defaults-link/defaults-link";

import type { UseMeandersFailureResult } from "./use-meanders-failure.types";
import type { QueryFailureDescription } from "@codebase/presentation";

// 🧩 Hook

/**
 * Words a refused meanders query and offers a way back.
 */
export function useMeandersFailure(): UseMeandersFailureResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { describeFailure };
}

// 🔏 Private Functions

/** A refused query offers the way back to the defaults. */
function describeFailure(error: Error): QueryFailureDescription | undefined {
  return error instanceof ApiError &&
    (error.code === "NOT_FOUND" || error.code === "BAD_USER_INPUT")
    ? { action: createElement(DefaultsLink), title: "This link cannot be read" }
    : undefined;
}
