import { frequencyRowSchema } from "./attest-candidates.constants";

import type {
  AttestationFinding,
  AttestCandidatesSummary,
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

/** The summary after `findings`, each counted under what attested it. */
export function tally(
  summary: AttestCandidatesSummary,
  findings: readonly AttestationFinding[],
): AttestCandidatesSummary {
  const count = (keep: (finding: AttestationFinding) => boolean): number =>
    findings.filter((finding) => keep(finding)).length;

  return {
    assayed: summary.assayed + findings.length,
    both: summary.both + count(({ corpus, lexicon }) => corpus && lexicon),
    corpusOnly:
      summary.corpusOnly + count(({ corpus, lexicon }) => corpus && !lexicon),
    lexiconOnly:
      summary.lexiconOnly + count(({ corpus, lexicon }) => lexicon && !corpus),
    passed:
      summary.passed + count(({ corpus, lexicon }) => !corpus && !lexicon),
  };
}

/** The verdict to record for a finding: a failure names the source that attested it. */
export function toVerdict({
  candidateId,
  corpus,
  lexicon,
}: AttestationFinding):
  | {
      candidateId: string;
      source: "both" | "corpus" | "lexicon";
      verdict: "failed";
    }
  | { candidateId: string; verdict: "passed" } {
  if (lexicon && corpus) {
    return { candidateId, source: "both", verdict: "failed" };
  }

  if (lexicon) {
    return { candidateId, source: "lexicon", verdict: "failed" };
  }

  return corpus
    ? { candidateId, source: "corpus", verdict: "failed" }
    : { candidateId, verdict: "passed" };
}

// 🔏 Private Functions
