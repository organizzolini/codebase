import { LEXICON_LANGUAGE, lexiconEntrySchema } from "./ingestion.constants";

import type {
  IngestionSummary,
  LexiconChunks,
  LexiconEntry,
  LexiconPronunciation,
  LexiconSense,
  LexiconWord,
  ParsedLine,
} from "./ingestion.types";

// 🌎 Public Functions

/** The two runs' counts added; the resume point stays the first's. */
export function addSummaries(
  first: IngestionSummary,
  second: IngestionSummary,
): IngestionSummary {
  return {
    entriesRead: first.entriesRead + second.entriesRead,
    linesRead: first.linesRead + second.linesRead,
    malformed: first.malformed + second.malformed,
    otherLanguage: first.otherLanguage + second.otherLanguage,
    pronunciationsWritten:
      first.pronunciationsWritten + second.pronunciationsWritten,
    resumedFrom: first.resumedFrom,
    sensesWritten: first.sensesWritten + second.sensesWritten,
    wordsWritten: first.wordsWritten + second.wordsWritten,
  };
}

/**
 * Validates one line of the stream and maps an English entry onto the rows it
 * writes. A line that is not JSON or not an entry is `malformed`, never an error.
 */
export function parseLexiconLine(line: string): ParsedLine {
  if (line.trim() === "") {
    return { kind: "blank" };
  }

  const entry = readEntry(line);

  if (entry === undefined) {
    return { kind: "malformed" };
  }

  if (entry.lang_code !== LEXICON_LANGUAGE) {
    return { kind: "other-language" };
  }

  return { kind: "word", word: mapEntry(entry) };
}

/** Splits a stream into lines, decoding bytes across chunk boundaries and dropping the empty tail. */
export async function* splitLines(
  chunks: LexiconChunks,
): AsyncGenerator<string> {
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

/** The total of `numbers`. */
export function sum(numbers: number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}

// 🔏 Private Functions

/** The entry as the word it writes. */
function mapEntry(entry: LexiconEntry): LexiconWord {
  const etymology = entry.etymology_text?.trim() ?? "";

  return {
    etymology: etymology === "" ? null : etymology,
    etymologyNumber: entry.etymology_number ?? 0,
    hyphenation: entry.hyphenations?.[0]?.parts ?? null,
    language: entry.lang_code,
    lemma: entry.word,
    partOfSpeech: entry.pos,
    pronunciations: mapPronunciations(entry),
    senses: mapSenses(entry),
  };
}

/** Each distinct transcription, named by the accent tags the lexicon gives it. */
function mapPronunciations(entry: LexiconEntry): LexiconPronunciation[] {
  const distinct = new Map<string, LexiconPronunciation>();

  for (const { ipa, tags = [] } of entry.sounds ?? []) {
    if (ipa !== undefined && ipa !== "") {
      const accent = tags.join(", ");

      distinct.set(`${accent}\u0000${ipa}`, { accent, ipa });
    }
  }

  return [...distinct.values()];
}

/** The sense, with the lexicon's nested glosses joined parent first. */
function mapSenses(entry: LexiconEntry): LexiconSense[] {
  return entry.senses.flatMap(({ examples = [], glosses = [] }) =>
    glosses.length === 0
      ? []
      : [
          {
            examples: examples.flatMap(({ text }) =>
              text === undefined || text === "" ? [] : [text],
            ),
            gloss: glosses.join(": "),
          },
        ],
  );
}

/** The validated entry, or undefined when the line is not JSON or not an entry. */
function readEntry(line: string): LexiconEntry | undefined {
  try {
    const parsed = lexiconEntrySchema.safeParse(JSON.parse(line));

    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}
