// 🔐 Private Constants

// 🔑 Public Constants

/** Opens the reason of a failure only the before side has. */
export const BEFORE_BRANCH_PREFIX = "Before the branch: ";

/** Names the snapshot folders, so a later run clears only its own. */
export const SNAPSHOT_PREFIX = "codometer-changes-";

// 🚨 Errors

/** Raised when a change report is asked for and the configuration declares no `changes`. */
export class MissingChangesError extends Error {
  constructor(configurationPath: string) {
    super(
      `"${configurationPath}" declares no \`changes\`, so there is nothing to list. Add a \`changes\` entry to it, naming \`projects\` (a \`marker\` glob and each project's \`configuration\` file) and the \`types\` to list.`,
    );
    this.name = "MissingChangesError";
  }
}

/** Raised when the one project a report is asked for is on neither side. */
export class MissingComparedProjectError extends Error {
  constructor(project: string) {
    super(`neither side holds a project at ${project}`);
    this.name = "MissingComparedProjectError";
  }
}

/** Raised when the marker finds no project on either side, so a report would say nothing changed. */
export class NothingComparedError extends Error {
  constructor(marker: string) {
    super(
      `neither side holds a project to compare, so nothing was measured. A project is a folder with a file matching "${marker}", which the configuration's \`changes.projects.marker\` says.`,
    );
    this.name = "NothingComparedError";
  }
}
