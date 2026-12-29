// 🏷️ Types

/** What Nx must hash of the configurations one project's tasks read. */
export interface ConfigurationInputs {
  /** The configurations and what they import, as Nx inputs. */
  readonly inputs: readonly string[];
  /** Whether Nx sees every one, so that none can change unseen. */
  readonly isTracked: boolean;
}

/** Arguments for listing the configurations each project's tasks read. */
export interface ListConfigurationInputsArguments<Project> {
  /** Absolute paths, by whatever stands for a project. One that is no file is left out. */
  readonly configurations: ReadonlyMap<Project, readonly string[]>;
  /** Absolute. */
  readonly workspaceRoot: string;
}

/** The configurations of every project asked about. */
export interface ListedConfigurationInputs<Project> {
  /** Why git could not say what it ignores, so that none is tracked. */
  readonly problem: string | undefined;
  readonly projects: ReadonlyMap<Project, ConfigurationInputs>;
}
