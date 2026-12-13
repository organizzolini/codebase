import { frequencyRowSchema } from "./attest-candidates.constants";

import type {
  LoadFrequenciesSummary,
  ParsedFrequencyLine,
} from "./attest-candidates.types";

// 🌎 Public Functions

/** The two runs' counts added; the resume point stays the first's. */
export function addLoadSummaries(
  first: LoadFrequenciesSummary,
  second: LoadFrequenciesSummary,
): LoadFrequenciesSummary {
  return {
    linesRead: first.linesRead + second.linesRead,
    malformed: first.malformed + second.malformed,
    resumedFrom: first.resumedFrom,
    rowsWritten: first.rowsWritten + second.rowsWritten,
  };
}

/** Reads one line as a word and its count; anything else is `malformed`, never an error. */
export function parseFrequencyLine(line: string): ParsedFrequencyLine {
  if (line.trim() === "") {
    return { kind: "blank" };
  }

  const [word, occurrences, ...rest] = line.split("\t");
  const row = frequencyRowSchema.safeParse({
    occurrences: occurrences?.trim(),
    word,
  });

  return row.success && rest.length === 0
    ? { kind: "row", ...row.data }
    : { kind: "malformed" };
}

// 🔏 Private Functions
