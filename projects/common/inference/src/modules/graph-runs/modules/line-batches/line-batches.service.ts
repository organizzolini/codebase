import { createReadStream } from "node:fs";

import { Injectable } from "@nestjs/common";

import { NEWLINE } from "./line-batches.constants";

import type { LineBatch, LineRead } from "./line-batches.types";

/** Reads a file a batch of lines at a time, from a byte offset a later run can resume at. */
@Injectable()
export class LineBatchesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The bytes of each newline-ended line in `bytes`, and the bytes after the last newline. */
  private splitCompleteLines(bytes: Buffer): { lines: Buffer[]; rest: Buffer } {
    const lines: Buffer[] = [];
    let start = 0;
    let lineEnd = bytes.indexOf(NEWLINE, start);

    while (lineEnd !== -1) {
      lines.push(bytes.subarray(start, lineEnd));
      start = lineEnd + 1;
      lineEnd = bytes.indexOf(NEWLINE, start);
    }

    return { lines, rest: bytes.subarray(start) };
  }

  // 🌎 Public Methods

  /**
   * Up to `maximumLines` lines from `byteOffset`, with the offset after the last;
   * blank lines count, the empty tail does not.
   */
  async read(
    file: string,
    byteOffset: number,
    maximumLines: number,
  ): Promise<LineBatch> {
    const lines: string[] = [];
    let nextByteOffset = byteOffset;

    for await (const read of this.readLines(file, byteOffset, maximumLines)) {
      lines.push(read.line);
      nextByteOffset = read.nextByteOffset;
    }

    return { lines, nextByteOffset };
  }

  /**
   * Up to `maximumLines` lines from `byteOffset`, each with its end offset in
   * bytes, so multi-byte characters never shift them.
   */
  async *readLines(
    file: string,
    byteOffset: number,
    maximumLines: number,
  ): AsyncGenerator<LineRead> {
    const decoder = new TextDecoder();
    const chunks: AsyncIterable<Buffer, void, undefined> = createReadStream(
      file,
      { start: byteOffset },
    );
    let pending: Buffer = Buffer.alloc(0);
    let offset = byteOffset;
    let yielded = 0;

    for await (const chunk of chunks) {
      const split = this.splitCompleteLines(Buffer.concat([pending, chunk]));

      pending = split.rest;

      for (const bytes of split.lines) {
        if (yielded >= maximumLines) {
          return;
        }

        offset += bytes.length + 1;
        yielded += 1;
        yield { line: decoder.decode(bytes), nextByteOffset: offset };
      }
    }

    if (pending.length > 0 && yielded < maximumLines) {
      yield {
        line: decoder.decode(pending),
        nextByteOffset: offset + pending.length,
      };
    }
  }
}
