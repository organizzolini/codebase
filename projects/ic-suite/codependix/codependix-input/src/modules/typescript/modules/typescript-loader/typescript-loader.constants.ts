import type { ProjectLoadFailure } from "./typescript-loader.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The versions of Node.js that can load a project, as each manifest's `engines` says. */
export const SUPPORTED_NODE = "22.15 or newer in the 22 line, or 24 or newer";

/** Marks the URL of a file imported anew, once a program has compiled it. */
export const PROGRAM_QUERY = "?program";

/** Name of the global function that the first statement of an import calls. */
export const START_LISTENER = "codependixImportStarted";

/**
 * Goes before the source of the first module of an import, on its first line. Dependencies run in
 * order, so this one runs before all others, and only once every one of them is linked.
 */
export const describeStart = (count: number): string =>
  `import "data:text/javascript,globalThis.${START_LISTENER}?.()//${String(count)}";`;

/** Code of the error for an import that leads nowhere. */
export const MODULE_NOT_FOUND = "ERR_MODULE_NOT_FOUND";

/** What the process says when it ends in the middle of loading a project. */
export const describeExit = ({
  fileName,
  projectName,
}: Pick<ProjectLoadFailure, "fileName" | "projectName">): string =>
  `❌ Stopped while loading ${projectName}${fileName === undefined ? "" : `, at ${fileName}`}: its code ended the process, or waits for something that never comes. Name the project in \`exclude\` to leave it out.\n`;

// 🚨 Errors

/** Raised when a project's code cannot be imported, or its container built. */
export class ProjectLoadError extends Error {
  constructor({ error, fileName, projectName }: ProjectLoadFailure) {
    const message = error instanceof Error ? error.message : String(error);
    // The lines after the first list what required the file.
    const [reason = message] = message.split("\n");

    super(
      `Could not load ${projectName}${fileName === undefined ? "" : `, at ${fileName}`}: ${reason.replace(/\.$/u, "")}. Name the project in \`exclude\` to leave it out.`,
      { cause: error },
    );
    this.name = "ProjectLoadError";
  }
}

/** Raised where Node.js is too old to load a project's TypeScript. */
export class UnsupportedNodeError extends Error {
  constructor(version: string) {
    super(
      `Node.js ${version} cannot load NestJS modules, which needs Node.js ${SUPPORTED_NODE}`,
    );
    this.name = "UnsupportedNodeError";
  }
}
