// 🏷️ Types

/** A batch of a file's lines and where the next one starts. */
export interface LineBatch {
  readonly lines: string[];
  readonly nextByteOffset: number;
}

/** One line of a file and where the next one starts. */
export interface LineRead {
  readonly line: string;
  readonly nextByteOffset: number;
}
