// 🔐 Private Constants

// 🔑 Public Constants

/** Opens the reason of a failure only the side before the branch has. */
export const BEFORE_BRANCH_PREFIX = "Before the branch: ";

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
