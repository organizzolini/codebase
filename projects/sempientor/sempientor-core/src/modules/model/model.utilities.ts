// 🌎 Public Functions

/** Whether a model error is a missing variable: a configuration key Nest cannot read. */
export function isConfigurationFailure(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.message.startsWith('Configuration key "OPENROUTER_')
  );
}

// 🔏 Private Functions
