import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** The temporary directories this test file made, until `removeLineFiles`. */
const directories: string[] = [];

/** The backslash that opens a JSON unicode escape. */
const BACKSLASH = String.fromCodePoint(0x5c);

/**
 * Swaps the NUL a bad line carries, raw or as a JSON escape, for a `0`
 * of the same byte length, so the file keeps its size and a rerun resumes.
 */
export async function healFile(file: string): Promise<void> {
  const text = await readFile(file, "utf8");

  await writeFile(
    file,
    text
      .replaceAll(`${BACKSLASH}u0000`, `${BACKSLASH}u0030`)
      .replaceAll(String.fromCodePoint(0), "0"),
  );
}

/** Removes every file the helpers above wrote; call it in `afterAll`. */
export async function removeLineFiles(): Promise<void> {
  await Promise.all(
    directories
      .splice(0)
      .map(async (directory) =>
        rm(directory, { force: true, recursive: true }),
      ),
  );
}

/**
 * Writes `lines` to a new file under a name no other test shares, so a run
 * never resumes another test's thread, and returns its path.
 */
export async function writeLinesFile(
  lines: string[],
  extension = "jsonl",
): Promise<string> {
  return writeTextFile(lines.map((line) => `${line}\n`).join(""), extension);
}

/**
 * Writes a stream of text or bytes to a new file, as `writeLinesFile` does,
 * and returns its path.
 */
export async function writeStreamFile(
  stream: AsyncIterable<string | Uint8Array, void, undefined>,
  extension = "jsonl",
): Promise<string> {
  const chunks: (string | Uint8Array)[] = [];

  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  return writeTextFile(
    Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))),
    extension,
  );
}

/** Writes `content` exactly as given to a new uniquely named file and returns its path. */
export async function writeTextFile(
  content: string | Uint8Array,
  extension = "jsonl",
): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), "sempientor-lines-"));

  directories.push(directory);

  const file = path.join(directory, `${randomUUID()}.${extension}`);

  await writeFile(file, content);

  return file;
}
