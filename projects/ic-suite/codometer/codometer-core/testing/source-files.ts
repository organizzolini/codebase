import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

/** Writes sources into a fresh directory, answering it with their names. */
export function writeSourceFiles(sources: Readonly<Record<string, string>>): {
  files: string[];
  workingDirectory: string;
} {
  const workingDirectory = createTemporaryDirectory("codometer-sources");

  writeFileTree(workingDirectory, sources);

  return { files: Object.keys(sources), workingDirectory };
}
