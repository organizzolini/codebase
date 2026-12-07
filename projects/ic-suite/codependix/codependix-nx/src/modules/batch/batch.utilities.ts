// 🌎 Public Functions

/**
 * The text a task fails with: the error's message, or the value as text when something else was thrown.
 */
export function describeError(thrown: unknown): string {
  return thrown instanceof Error ? thrown.message : String(thrown);
}

// 🔏 Private Functions
