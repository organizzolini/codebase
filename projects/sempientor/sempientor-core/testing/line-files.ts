import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/**
 * Swaps the NUL a bad line carries, raw or as a JSON escape, for a `0`
 * of the same byte length, so the file keeps its size and a rerun resumes.
 */
export async function healFile(file: string): Promise<void> {
  const text = await readFile(file, "utf8");

  await writeFile(
    file,
    text
      .replaceAll(String.raw`\u0000`, String.raw`\u0030`)
      .replaceAll("\0", "0"),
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
  const directory = await mkdtemp(path.join(tmpdir(), "sempientor-lines-"));
  const file = path.join(directory, `${randomUUID()}.${extension}`);

  await writeFile(file, lines.map((line) => `${line}\n`).join(""));

  return file;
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

  const directory = await mkdtemp(path.join(tmpdir(), "sempientor-lines-"));
  const file = path.join(directory, `${randomUUID()}.${extension}`);

  await writeFile(
    file,
    Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))),
  );

  return file;
}
