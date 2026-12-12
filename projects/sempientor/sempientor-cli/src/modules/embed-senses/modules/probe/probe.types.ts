// 🏷️ Types

/** The parsed `probe` options; each is optional. */
export interface ProbeCommandOptions {
  /** Whether the operand senses may be matches. */
  readonly includeOperands?: boolean;

  /** How many nearest senses to list. */
  readonly limit?: number;
}
