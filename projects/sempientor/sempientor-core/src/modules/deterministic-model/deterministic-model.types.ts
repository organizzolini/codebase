// 🏷️ Types

/** Options for the deterministic model; captures key on the prompt alone. */
export interface DeterministicModelOptions {
  readonly dimensions?: number;
  readonly responses?: Readonly<Record<string, unknown>>;
}

// 📤 Exports
