// 🌎 Public Functions

/** What the log keeps of a thrown value: its stack, or else its message. */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.stack || error.message : String(error);
}

// 🔏 Private Functions
