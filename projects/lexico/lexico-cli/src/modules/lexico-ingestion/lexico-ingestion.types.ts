// 🏷️ Types

/**
 * One entry an interactive option prompt offers.
 */
export interface CommandOptionChoice {
  title: string;
  value: string;
}

/** String flag value: the text, `true` if bare, or absent. */
export type CommandOptionValue = boolean | null | string | undefined;

/**
 * Which root ingestion stages execute: every one not given as `false`.
 */
export interface LexicoIngestionCommandOptions {
  dictionary?: boolean;
  library?: boolean;
  librarySources?: boolean;
  literature?: boolean;
  wikipedia?: boolean;
}

/** One stage of the root ingestion pipeline. */
export interface LexicoIngestionStage {
  /** Runs the stage, resolving the sources that failed. */
  ingest: () => Promise<string[]>;

  isEnabled: boolean;

  /** What the log says as the stage starts. */
  message: string;

  /** The stage's flag, without its dashes. */
  name: string;
}

/** Prompt inputs for picking a missing flag value. */
export interface SelectChoiceArguments {
  choices: CommandOptionChoice[];
  message: string;
  noSelectionTitle: string;
}
