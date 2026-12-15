import { Injectable } from "@nestjs/common";
import { In } from "typeorm";

import {
  Pronunciation,
  pronunciationSource,
  Word,
} from "@codebase/sempientor-db";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";
import { openLinesFile } from "../../../resumable-lines/resumable-lines.utilities";

import {
  ARPABET_CONSONANTS,
  ARPABET_VOWELS,
  BACKFILL_ACCENT,
  BACKFILL_CHECKPOINT_PREFIX,
  BACKFILL_LANGUAGE,
  DICTIONARY_COMMENT_PREFIX,
  dictionaryEntrySchema,
  EMPTY_BACKFILL_SUMMARY,
  LEGAL_ONSETS,
  UNSTRESSED_VOWELS,
} from "./pronunciation-backfill.constants";

import type {
  BackfillPlan,
  DictionaryEntry,
  ParsedDictionaryLine,
  PronunciationBackfillInput,
  PronunciationBackfillSummary,
  Syllable,
} from "./pronunciation-backfill.types";
import type { EntityManager } from "typeorm";

/**
 * Fills in the pronunciations the lexicon lacks from a pronunciation
 * dictionary stream, so it can resume. An entry matches every English word row of
 * that lemma, ignoring case; rows with a lexicon pronunciation are left alone,
 * the others gain one `pronunciation-dictionary` row per entry.
 */
@Injectable()
export class PronunciationBackfillService {
  // 🏗 Dependency Injection

  constructor(private readonly resumableLines: ResumableLinesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many of the cluster's leading consonants stay in the previous syllable. */
  private codaLength(cluster: string[]): number {
    for (let length = 0; length < cluster.length; length += 1) {
      const onset = cluster.slice(length);

      if (
        onset.length === 1
          ? onset[0] !== "NG"
          : LEGAL_ONSETS.has(onset.join(" "))
      ) {
        return length;
      }
    }

    return cluster.length;
  }

  /** Writes one batch in the transaction that moves the checkpoint, then returns what it did. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<PronunciationBackfillSummary> {
    const parsed = lines.map((line) => this.parseDictionaryLine(line));
    const entries = parsed.flatMap((line) =>
      line.kind === "entry" ? [line.entry] : [],
    );
    const counts = await this.writeEntries(manager, entries);

    return {
      ...counts,
      entriesRead: entries.length,
      linesRead: lines.length,
      malformed: parsed.filter((line) => line.kind === "malformed").length,
    };
  }

  /** Which of `wordIds` already have a lexicon pronunciation. */
  private async findLexiconWordIds(
    manager: EntityManager,
    wordIds: string[],
  ): Promise<Set<string>> {
    const rows =
      wordIds.length === 0
        ? []
        : await manager.findBy(Pronunciation, {
            source: pronunciationSource.lexicon,
            wordId: In(wordIds),
          });

    return new Set(rows.map(({ wordId }) => wordId));
  }

  /** The ids of the English word rows spelled as any of `keys`, ignoring case, by lowercase lemma. */
  private async findWordIds(
    manager: EntityManager,
    keys: string[],
  ): Promise<Map<string, string[]>> {
    const words =
      keys.length === 0
        ? []
        : await manager
            .createQueryBuilder(Word, "word")
            .where("word.language = :language", { language: BACKFILL_LANGUAGE })
            .andWhere("lower(word.lemma) IN (:...keys)", { keys })
            .getMany();
    const byKey = new Map<string, string[]>();

    for (const { id, lemma } of words) {
      byKey.set(lemma.toLowerCase(), [
        ...(byKey.get(lemma.toLowerCase()) ?? []),
        id,
      ]);
    }

    return byKey;
  }

  /** Whether the phone is a vowel, which alone carries a stress digit. */
  private isVowel(phone: string): boolean {
    return /\d$/.test(phone);
  }

  /** The IPA of one ARPAbet phone, its stress digit read for vowels. */
  private phoneIpa(phone: string): string {
    const base = phone.replace(/\d$/, "");
    const consonant = ARPABET_CONSONANTS[base];

    if (consonant !== undefined) {
      return consonant;
    }

    const stressed = ARPABET_VOWELS[base] ?? "";

    return phone.endsWith("0")
      ? (UNSTRESSED_VOWELS[base] ?? stressed)
      : stressed;
  }

  /** Decides what a batch writes: lexicon-pronounced matches are skipped, the rest get one row per transcription. */
  private planBackfill(
    entries: DictionaryEntry[],
    wordIds: ReadonlyMap<string, string[]>,
    withLexicon: ReadonlySet<string>,
  ): BackfillPlan {
    const rows = new Map<string, Partial<Pronunciation>>();
    let skippedLexicon = 0;
    let unmatched = 0;
    let wordsMatched = 0;

    for (const { ipa, key } of entries) {
      const matches = wordIds.get(key) ?? [];

      unmatched += matches.length === 0 ? 1 : 0;
      wordsMatched += matches.length;

      for (const wordId of matches) {
        if (withLexicon.has(wordId)) {
          skippedLexicon += 1;
        } else {
          rows.set(`${wordId}\u0000${ipa}`, {
            accent: BACKFILL_ACCENT,
            ipa,
            source: pronunciationSource.pronunciationDictionary,
            wordId,
          });
        }
      }
    }

    return {
      counts: {
        ...EMPTY_BACKFILL_SUMMARY,
        pronunciationsWritten: rows.size,
        skippedLexicon,
        unmatched,
        wordsMatched,
      },
      rows: [...rows.values()],
    };
  }

  /** The IPA stress mark of the vowel's digit: primary, secondary, or none. */
  private stressOf(phone: string): string {
    return (
      ({ "1": "ˈ", "2": "ˌ" } as Record<string, string>)[phone.slice(-1)] ?? ""
    );
  }

  /** Splits the phones around their vowels, giving each syllable the longest legal onset. */
  private syllabify(phones: string[]): Syllable[] {
    const nuclei = phones.flatMap((phone, index) =>
      this.isVowel(phone) ? [index] : [],
    );

    if (nuclei.length === 0) {
      return [
        {
          ipa: phones.map((phone) => this.phoneIpa(phone)).join(""),
          stress: "",
        },
      ];
    }

    return nuclei.map((nucleus, position) => {
      const previous = nuclei[position - 1];
      const next = nuclei[position + 1];
      const start =
        previous === undefined
          ? 0
          : previous + 1 + this.codaLength(phones.slice(previous + 1, nucleus));
      const end =
        next === undefined
          ? phones.length
          : nucleus + 1 + this.codaLength(phones.slice(nucleus + 1, next));

      return {
        ipa: phones
          .slice(start, end)
          .map((phone) => this.phoneIpa(phone))
          .join(""),
        stress: phones
          .slice(nucleus, nucleus + 1)
          .map((phone) => this.stressOf(phone))
          .join(""),
      };
    });
  }

  // 🌎 Public Methods

  /** Matches the batch's entries to words and upserts the missing pronunciations. */
  private async writeEntries(
    manager: EntityManager,
    entries: DictionaryEntry[],
  ): Promise<PronunciationBackfillSummary> {
    const wordIds = await this.findWordIds(manager, [
      ...new Set(entries.map(({ key }) => key)),
    ]);
    const withLexicon = await this.findLexiconWordIds(
      manager,
      [...wordIds.values()].flat(),
    );
    const { counts, rows } = this.planBackfill(entries, wordIds, withLexicon);

    if (rows.length > 0) {
      await manager.upsert(Pronunciation, rows, [
        "wordId",
        "source",
        "accent",
        "ipa",
      ]);
    }

    return counts;
  }

  /** The two runs' counts added; the resume point stays the first's. */
  addBackfillSummaries(
    first: PronunciationBackfillSummary,
    second: PronunciationBackfillSummary,
  ): PronunciationBackfillSummary {
    return {
      entriesRead: first.entriesRead + second.entriesRead,
      linesRead: first.linesRead + second.linesRead,
      malformed: first.malformed + second.malformed,
      pronunciationsWritten:
        first.pronunciationsWritten + second.pronunciationsWritten,
      resumedFrom: first.resumedFrom,
      skippedLexicon: first.skippedLexicon + second.skippedLexicon,
      unmatched: first.unmatched + second.unmatched,
      wordsMatched: first.wordsMatched + second.wordsMatched,
    };
  }

  /** Converts ARPAbet phones to General American IPA, with stress marks and syllable dots. */
  arpabetToIpa(phones: string[]): string {
    // Syllables break after the maximal legal onset; stress 1 becomes ˈ and 2
    // becomes ˌ before its syllable, replacing the dot.
    const syllables = this.syllabify(phones);

    const body = syllables
      .map(({ ipa, stress }, index) =>
        index === 0 || stress !== "" ? `${stress}${ipa}` : `.${ipa}`,
      )
      .join("");

    return `/${body}/`;
  }

  /** Reads `stream` after the committed lines, skipping comments and counting malformed lines. */
  async backfill({
    batchSize,
    identity,
    stream,
  }: PronunciationBackfillInput): Promise<PronunciationBackfillSummary> {
    const { batches, resumedFrom } = await this.resumableLines.read({
      batchSize,
      checkpoint: `${BACKFILL_CHECKPOINT_PREFIX}${identity}`,
      commit: async (lines, manager) => this.commitBatch(lines, manager),
      stream,
    });

    return batches.reduce(
      (total, batch) => this.addBackfillSummaries(total, batch),
      {
        ...EMPTY_BACKFILL_SUMMARY,
        resumedFrom,
      },
    );
  }

  /**
   * Backfills from a local dictionary file, named by its file name and size
   * so another download under the same name starts afresh.
   */
  async backfillFile(file: string): Promise<PronunciationBackfillSummary> {
    const { identity, stream } = await openLinesFile(file);

    return this.backfill({ identity, stream });
  }

  /** Reads one `word PH1 PH2 …` line; blank and `;;;` lines are `blank`, other invalid ones `malformed`. */
  parseDictionaryLine(line: string): ParsedDictionaryLine {
    const text = line.trim();

    if (text === "" || text.startsWith(DICTIONARY_COMMENT_PREFIX)) {
      return { kind: "blank" };
    }

    const [word = "", ...phones] = text.split(/\s+/);
    const parsed = dictionaryEntrySchema.safeParse({ phones, word });

    if (!parsed.success) {
      return { kind: "malformed" };
    }

    return {
      entry: {
        ipa: this.arpabetToIpa(parsed.data.phones),
        key: parsed.data.word.replace(/\(\d+\)$/, "").toLowerCase(),
      },
      kind: "entry",
    };
  }
}
