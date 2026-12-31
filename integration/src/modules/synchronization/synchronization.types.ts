import type { LoggerService } from "@codebase/observability";

// 🏷️ Types

/** A command with its own Nx target; a check has no `write`. */
export interface SynchronizableCommand {
  /** What fixes a failure; absent, the report names the command's own Nx target. */
  readonly fixCommand?: string;
  /** The Nx target of `integration` that runs it. */
  readonly synchronizationLabel: string;
  synchronize(mode: SynchronizationMode): Promise<boolean>;
}

/** Supported synchronization execution modes. */
export type SynchronizationMode = "check" | "write";

/** Outcome of one command within a run of every synchronization. */
export interface SynchronizationResult {
  readonly failure?: string | undefined;
  readonly fix: string;
  readonly label: string;
  readonly succeeded: boolean;
}

/** What one command's own Nx target runs. */
export interface SynchronizationRunOptions {
  readonly command: SynchronizableCommand;
  readonly loggerService: LoggerService;
  readonly passedParameters: string[];
}
