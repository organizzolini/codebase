import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** The temporary directories written, until `removeLineFiles`. */
const directories: string[] = [];

/** Deletes every file `writeLineFile` wrote. */
export async function removeLineFiles(): Promise<void> {
  await Promise.all(
    directories
      .splice(0)
      .map(async (directory) =>
        rm(directory, { force: true, recursive: true }),
      ),
  );
}

/** Writes `text` to a new temporary file and returns its path. */
export async function writeLineFile(text: string): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), "graph-runs-"));

  directories.push(directory);

  const file = path.join(directory, "lines.txt");

  await writeFile(file, text);

  return file;
}
