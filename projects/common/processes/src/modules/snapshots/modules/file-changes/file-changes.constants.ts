// 🔐 Private Constants

// 🔑 Public Constants

/** `diff` arguments that list files with their statuses, before the refs. */
export const FILE_CHANGE_ARGUMENTS = [
  "diff",
  "--name-status",
  "--no-renames",
  "--relative",
  "--ignore-submodules=none",
  "--no-ext-diff",
  "-z",
];

/** Arguments that list the files git neither tracks nor ignores. */
export const UNTRACKED_ARGUMENTS = [
  "ls-files",
  "--others",
  "--exclude-standard",
  "-z",
];

// 🚨 Errors

/** Raised for a head whose projects the checked-out files may not list. */
export class HeadNotCheckedOutError extends Error {
  constructor(head: string) {
    super(
      `--head ${head} is not the checked-out commit. A workspace comparison takes its projects from the checked-out files, so it could miss one. Check ${head} out and run it again, or compare one project with that project's own compare target.`,
    );
    this.name = "HeadNotCheckedOutError";
  }
}
