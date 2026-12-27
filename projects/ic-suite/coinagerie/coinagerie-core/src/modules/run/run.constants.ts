// 🔐 Private Constants

// 🔑 Public Constants

/** The formats `--format` names; the first is the default. */
export const MEASURE_FORMATS: readonly string[] = ["markdown", "json"];

/** Why `--check` and `--write` cannot both be asked for. */
export const findModeConflict = (flags: {
  check?: boolean | undefined;
  write?: boolean | undefined;
}): string | undefined =>
  flags.check === true && flags.write === true
    ? "--check and --write cannot be combined"
    : undefined;

/** Prefix opening each directory's report line, matching the `coinagerie` command. */
export const REPORT_MARK = "🪙";
