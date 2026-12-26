// 🔐 Private Constants

// 🔑 Public Constants

/** Its deletion marks a removed or moved project's folder. */
export const PROJECT_MANIFEST_SUFFIX = "/project.json";

/** Printed when a workspace comparison has no project to cover. */
export const NO_AFFECTED_PROJECTS = "No affected projects to compare.\n";

/** Raised for a head whose projects the checked-out files may not list. */
export class HeadNotCheckedOutError extends Error {
  constructor(head: string) {
    super(
      `--head ${head} is not the checked-out commit. A workspace comparison takes its projects from the checked-out files, so it could miss one. Check ${head} out and run it again, or compare one project with that project's own compare target.`,
    );
    this.name = "HeadNotCheckedOutError";
  }
}
