// 🏷️ Types

/** Options accepted by the oxfmt executor. */
export interface OxfmtExecutorOptions {
  readonly configuration: string;
  readonly ignorePath?: string | undefined;
  readonly write?: boolean | undefined;
}
