// 🏷️ Types

import type { ProjectOptions } from "../../typescript.types";
import type { InertImport } from "./modules/inert-factories/inert-factories.types";

/** An import, and the options that say where it leads. */
export interface ImportedSpecifier {
  readonly importerUrl: string | undefined;
  readonly options: ProjectOptions;
  readonly specifier: string;
}

/** How far the import under way has come. */
export interface ImportProgress {
  /** Whether its first module is loaded, which hears of the start. */
  hasLoaded: boolean;
  /** Whether code runs, or ran, that importing again would run again. */
  hasStarted: boolean;
}

/** What a file exports, by name. */
export type LoadedFile = Readonly<Record<string, unknown>> & {
  readonly default?: Readonly<Record<string, unknown>>;
};

/** What a project's files are imported with, for as long as it is loaded. */
export interface LoadingProject extends InertImport {
  readonly absoluteRoot: string;
  /** The file being imported, if any, as told from the project's folder. */
  fileName: string | undefined;
  readonly options: ProjectOptions;
  readonly projectName: string;
}

/** Why a project cannot be loaded, and at which of its files. */
export interface ProjectLoadFailure {
  readonly error: unknown;
  readonly fileName: string | undefined;
  readonly projectName: string;
}
