import type { CodeArguments, SideOfArguments } from "./contents.types";

// 🌎 Public Functions

/** What reads one side of a file, the given declarations cut out. */
export function sideOf({
  branch,
  declarations,
  file,
  side,
}: SideOfArguments): Omit<CodeArguments, "imports"> {
  return { declarations, directory: branch[side].directory, path: file[side] };
}

// 🔏 Private Functions
