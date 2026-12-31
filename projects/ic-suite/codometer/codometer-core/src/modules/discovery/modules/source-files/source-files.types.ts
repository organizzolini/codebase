// 🏷️ Types

/** The files one analysis reads, and what it does with each. */
export interface ReadEachArguments {
  files: readonly string[];
  /** Counts one file. A throw skips the file, like a failed read. */
  read: (content: string, filePath: string) => void;
  /** What a file that could not be read or counted is reported as. */
  skippedMessage: string;
  workingDirectory: string;
}
