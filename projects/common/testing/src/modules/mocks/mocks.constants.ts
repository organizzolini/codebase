import { vi } from "vitest";

import type { PromptAnswers } from "./mocks.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Default test date used across time-sensitive tests.
 */
export const DEFAULT_TEST_DATE = new Date("2025-03-20T14:46:00Z");

/** Stand-in for `prompts`. Queue answers with `answerPrompts`, else empty. */
export const promptsMock = vi
  .fn<(questions: unknown) => Promise<PromptAnswers>>()
  .mockResolvedValue({});
