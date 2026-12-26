// 🏷️ Types

/** Options accepted by the oxlint executor. */
export interface OxlintExecutorOptions {
  readonly configuration: string;
  readonly fix?: boolean | undefined;
  readonly ignorePath?: string | undefined;
}
