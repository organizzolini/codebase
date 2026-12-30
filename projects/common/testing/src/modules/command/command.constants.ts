// 🔐 Private Constants

// 🔑 Public Constants

/** The only parent environment variables a sandboxed command inherits. */
export const INHERITED_ENVIRONMENT_KEYS: readonly string[] = [
  "HOME",
  "LANG",
  "LC_ALL",
  "PATH",
  "TMPDIR",
  "USER",
];

/** How long a sandboxed command may run before it is stopped. */
export const DEFAULT_COMMAND_TIMEOUT_MS = 120_000;

/** Node's warning lines, with the hint that follows them. */
export const NODE_WARNING_PATTERN =
  /\(node:\d+\) (?:\[[A-Z]+\d+\] )?\w*Warning: [^\n]*\n?|\(Use `node --[\w-]+ \.\.\.` to show where the warning was created\)\n?/gu;

/** The one final line break execa trimmed from each captured stream. */
export const FINAL_LINE_BREAK_PATTERN = /\r?\n$/u;

/** Where Nx starts to sum up a run, after its task's output. */
export const NX_SUMMARY_PATTERN = /\n NX {3}|\n {2}Run duration:/u;

/** The lines Nx puts before what a task printed, naming the task. */
export const NX_TASK_HEADING_PATTERN = /^> (?:nx run )?[^\s:]+:\S.*$/gmu;
