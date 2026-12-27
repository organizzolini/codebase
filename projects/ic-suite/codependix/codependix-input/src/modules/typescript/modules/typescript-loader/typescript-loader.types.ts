// 🏷️ Types

/** Which file to import, and how it is compiled. */
export interface ImportFileArguments {
  /** Absolute path of the file. */
  readonly fileName: string;
  /** Absolute path of its project's TypeScript configuration. */
  readonly tsconfigPath: string;
}

/** What a file exports, by name. */
export type LoadedFile = Readonly<Record<string, unknown>> & {
  readonly default?: Readonly<Record<string, unknown>>;
};
