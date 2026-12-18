import path from "node:path";
import { fileURLToPath } from "node:url";

import { exampleDirectory } from "./document/reading-order";

// 🔑 Public Constants

/** This package's root, resolved from this file, not the cwd. */
export const PROJECT_ROOT_DIRECTORY = path.resolve(
  fileURLToPath(import.meta.url),
  "../../..",
);

/** Directory holding every example; committed so readers need not run. */
export const EXAMPLES_DIRECTORY = path.join(PROJECT_ROOT_DIRECTORY, "examples");

/** Resolves one example subject's absolute root. */
export const resolveExample = (
  ...[id, ...segments]: [id: string, ...segments: string[]]
): string => path.join(EXAMPLES_DIRECTORY, exampleDirectory(id), ...segments);
