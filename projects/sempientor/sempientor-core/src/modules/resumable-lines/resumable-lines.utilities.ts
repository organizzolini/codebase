import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

import type { LineChunks, LinesFile } from "./resumable-lines.types";

// 🌎 Public Functions

/** Opens a local file as a stream named by its file name and size. */
export async function openLinesFile(file: string): Promise<LinesFile> {
  const { size } = await stat(file);

  return {
    identity: `${path.basename(file)}:${size}`,
    stream: createReadStream(file),
  };
}

/** Splits a stream into lines, decoding bytes across chunk boundaries and dropping the empty tail. */
export async function* splitLines(chunks: LineChunks): AsyncGenerator<string> {
  const decoder = new TextDecoder();
  let pending = "";

  for await (const chunk of chunks) {
    pending +=
      typeof chunk === "string"
        ? chunk
        : decoder.decode(chunk, { stream: true });

    const lastBreak = pending.lastIndexOf("\n");

    if (lastBreak !== -1) {
      yield* pending.slice(0, lastBreak).split("\n");
      pending = pending.slice(lastBreak + 1);
    }
  }

  pending += decoder.decode();

  if (pending !== "") {
    yield pending;
  }
}

// 🔏 Private Functions
