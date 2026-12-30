import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** The temporary directories this test file made, until `removeLineFiles`. */
const directories: string[] = [];

/** The backslash that opens a JSON unicode escape. */
const BACKSLASH = String.fromCodePoint(0x5c);

/** The path of a genuine extract in the fixture folder. */
export function fixturePath(name: string): string {
  return path.join(import.meta.dirname, "fixtures", name);
}

/**
 * Swaps a bad line's NUL, raw or JSON-escaped, for a same-length `0`, so the
 * file keeps its size and resumes.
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

/** The lines of a genuine extract in the fixture folder, blank ones left out. */
export async function readFixtureLines(name: string): Promise<string[]> {
  const text = await readFile(fixturePath(name), "utf8");

  return text.split("\n").filter(Boolean);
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
 * Writes `lines` to a file no other test shares, so no run resumes another's
 * thread; returns its path.
 */
export async function writeLinesFile(
  lines: string[],
  extension = "jsonl",
): Promise<string> {
  return writeTextFile(lines.map((line) => `${line}\n`).join(""), extension);
}

/** Writes `content` exactly as given to a new uniquely named file and returns its path. */
async function writeTextFile(
  content: string,
  extension: string,
): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), "sempientor-lines-"));

  directories.push(directory);

  const file = path.join(directory, `${randomUUID()}.${extension}`);

  await writeFile(file, content);

  return file;
}
