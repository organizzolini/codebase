// 🔐 Private Constants

// 🔑 Public Constants

/** Captures the folder of a file that may declare a project. */
export const PROJECT_FILE_FOLDER =
  /^(?<folder>.+)\/(?:package|project)\.json$/u;

/** Printed when a workspace comparison has no project to cover. */
export const NO_AFFECTED_PROJECTS = "No affected projects to compare.\n";
