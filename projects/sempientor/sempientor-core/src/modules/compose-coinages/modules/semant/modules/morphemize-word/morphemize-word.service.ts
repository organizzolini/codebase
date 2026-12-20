import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { AFFIX_PARTS_OF_SPEECH } from "../../../../../discover-affixes/discover-affixes.constants";
import { DEPTH_LIMIT } from "../../../../compose-coinages.constants";
import { ComposeReadingsService } from "../../../compose-readings/compose-readings.service";

import {
  AFFIX_SENSES_SQL,
  AFFIXES_SQL,
  MINIMUM_ROOT_LENGTH,
  morphemizeWordInputSchema,
  ROOTS_SQL,
  SPLIT_PARTS_SQL,
  WORD_SENSES_SQL,
} from "./morphemize-word.constants";

import type {
  Affix,
  AffixSense,
  MorphemeSequence,
  MorphemizedWord,
  MorphemizeWordInput,
  PlainAffixPiece,
  PlainSequence,
  RootForm,
  Split,
  SplitPartRow,
  WordSense,
  WordSenseRow,
} from "./morphemize-word.types";
import type { EntityManager } from "typeorm";

/**
 * Reads a word as legal morpheme sequences and gives each morpheme every sense
 * it carries: dictionary senses for a root, induced senses for an affix. It
 * reads only the database and returns the same answer for the same data.
 */
@Injectable()
export class MorphemizeWordService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly readings: ComposeReadingsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every sequence the word has: those etymology states and those that spell it. */
  private async findSequences(
    manager: EntityManager,
    language: string,
    word: string,
  ): Promise<PlainSequence[]> {
    const wordSplits = this.groupSplitParts(
      await manager.query<SplitPartRow[]>(SPLIT_PARTS_SQL, [
        language,
        this.caseVariants([word]),
        AFFIX_PARTS_OF_SPEECH,
      ]),
    );
    const segmented = await this.segmentedSequences(manager, language, word);

    return this.preferDecomposed(
      this.mergeSequences([...wordSplits, ...segmented]),
    );
  }

  /** The senses of every morpheme: roots by form, reusing `known`, others by row. */
  private async loadSenses(
    manager: EntityManager,
    request: {
      known: ReadonlyMap<string, WordSense[]>;
      language: string;
      sequences: readonly PlainSequence[];
    },
  ): Promise<{
    affix: Map<string, AffixSense[]>;
    root: Map<string, WordSense[]>;
  }> {
    const { known, language, sequences } = request;
    const rootForms = new Set<string>();
    const affixIds = new Set<string>();

    for (const morpheme of sequences.flatMap(({ morphemes }) => morphemes)) {
      if (morpheme.kind === "root") {
        rootForms.add(morpheme.form);
      } else {
        affixIds.add(morpheme.morphemeId);
      }
    }

    const missing = [...rootForms].filter((form) => !known.has(form));
    const wordRows =
      missing.length === 0
        ? []
        : await manager.query<WordSenseRow[]>(WORD_SENSES_SQL, [
            language,
            this.caseVariants(missing),
            AFFIX_PARTS_OF_SPEECH,
          ]);
    const senseRows = await manager.query<
      (AffixSense & { morphemeId: string })[]
    >(AFFIX_SENSES_SQL, [[...affixIds]]);
    const affix = new Map<string, AffixSense[]>();

    for (const { morphemeId, ...sense } of senseRows) {
      affix.set(morphemeId, [
        ...(affix.get(morphemeId) ?? []),
        { ...sense, source: "induced" },
      ]);
    }

    return {
      affix,
      root: new Map([...known, ...this.wordSensesByForm(wordRows)]),
    };
  }

  /** Every chain of prefixes from the left edge, with what is left. */
  private peelPrefixes(
    rest: string,
    prefixes: readonly Affix[],
    budget: number,
  ): [Affix[], string][] {
    const further = prefixes
      .filter(
        (prefix) =>
          budget > 0 &&
          rest.length > prefix.form.length &&
          rest.startsWith(prefix.form),
      )
      .flatMap((prefix) =>
        this.peelPrefixes(
          rest.slice(prefix.form.length),
          prefixes,
          budget - 1,
        ).map(([chain, left]): [Affix[], string] => [[prefix, ...chain], left]),
      );

    return [[[], rest], ...further];
  }

  /** Every chain of suffixes from the right edge, in word order, with the root left. */
  private peelSuffixes(
    rest: string,
    suffixes: readonly Affix[],
    budget: number,
  ): [Affix[], string][] {
    const further = suffixes
      .filter(
        (suffix) =>
          budget > 0 &&
          rest.length > suffix.form.length &&
          rest.endsWith(suffix.form),
      )
      .flatMap((suffix) =>
        this.restoredBases(rest, suffix).flatMap((base) =>
          this.peelSuffixes(base, suffixes, budget - 1).map(
            ([chain, root]): [Affix[], string] => [[...chain, suffix], root],
          ),
        ),
      );

    return [[[], rest], ...further];
  }

  /** An affix as a piece of a sequence. */
  private plainAffix({
    form,
    kind,
    morphemeId,
    usage,
  }: Affix): PlainAffixPiece {
    return { form, kind, morphemeId, usage };
  }

  /** The bases that give `form` when the suffix is adjoined, by the same spelling rules. */
  private restoredBases(form: string, suffix: Affix): string[] {
    const stripped = form.slice(0, -suffix.form.length);
    const candidates = [stripped, `${stripped}e`];

    if (stripped.endsWith("i")) {
      candidates.push(`${stripped.slice(0, -1)}y`);
    }

    return candidates.filter(
      (base) => this.readings.adjoin(base, suffix.form, "suffix") === form,
    );
  }

  /** The word read as a root with affixes peeled off it, for each root the lexicon holds. */
  private async segmentedSequences(
    manager: EntityManager,
    language: string,
    word: string,
  ): Promise<PlainSequence[]> {
    const affixes = await manager.query<Affix[]>(AFFIXES_SQL, [
      language,
      this.affixForms(word),
    ]);
    const splits = this.splitWord(word, affixes, DEPTH_LIMIT);
    const roots = await manager.query<RootForm[]>(ROOTS_SQL, [
      language,
      this.caseVariants([...new Set(splits.map(({ root }) => root))]),
      AFFIX_PARTS_OF_SPEECH,
    ]);
    const rootByForm = new Map(roots.map((root) => [root.form, root]));
    const segmented = splits.flatMap((split) => {
      const root = rootByForm.get(split.root);

      return root === undefined ? [] : [this.splitSequence(split, root)];
    });

    return segmented;
  }

  // 🌎 Public Methods

  /**
   * Every form a peeled affix may spell: the word's substrings, each with a silent
   * e added or an i written as y.
   */
  affixForms(word: string): string[] {
    const forms = new Set<string>();

    for (let start = 0; start < word.length; start += 1) {
      for (let end = start + 1; end <= word.length; end += 1) {
        const piece = word.slice(start, end);

        forms.add(piece);
        forms.add(`${piece}e`);

        if (piece.endsWith("i")) {
          forms.add(`${piece.slice(0, -1)}y`);
        }
      }
    }

    return [...forms];
  }

  /** The spellings a lemma may take: lowercase, capitalized and upper case. */
  caseVariants(forms: readonly string[]): string[] {
    return [
      ...new Set(
        forms.flatMap((form) => [
          form,
          form.charAt(0).toUpperCase() + form.slice(1),
          form.toUpperCase(),
        ]),
      ),
    ];
  }

  /** Reads each split of the word as one sequence, stated when Wiktionary lists it. */
  groupSplitParts(rows: readonly SplitPartRow[]): PlainSequence[] {
    const groups = new Map<string, SplitPartRow[]>();

    for (const row of rows) {
      groups.set(row.splitId, [...(groups.get(row.splitId) ?? []), row]);
    }

    return [...groups.values()].map((parts) =>
      this.plainSequence(
        parts
          .toSorted((a, b) => a.position - b.position)
          .map(({ form, kind, morphemeId, usage }) => ({
            form,
            kind,
            morphemeId,
            usage,
          })),
        parts.some(({ inWiktionary }) => inWiktionary),
      ),
    );
  }

  /** Merges sequences by their pieces, the first of each kept; stated come first. */
  mergeSequences(sequences: readonly PlainSequence[]): PlainSequence[] {
    const merged = new Map<string, PlainSequence>();

    for (const sequence of sequences) {
      const key = this.sequenceKey(sequence);

      if (!merged.has(key)) {
        merged.set(key, sequence);
      }
    }

    return [...merged.values()];
  }

  /**
   * Reads the word as its best legal sequences with every morpheme's senses.
   * An unreadable word gives no sequences; bad input is a `ZodError`.
   */
  async morphemizeWord(input: MorphemizeWordInput): Promise<MorphemizedWord> {
    const { language, limit, word } = morphemizeWordInputSchema.parse(input);

    return this.dataSource.transaction("REPEATABLE READ", async (manager) => {
      await manager.query("set transaction read only");

      const attestedRows = await manager.query<WordSenseRow[]>(
        WORD_SENSES_SQL,
        [language, this.caseVariants([word]), AFFIX_PARTS_OF_SPEECH],
      );
      const attestedByForm = this.wordSensesByForm(attestedRows);
      const ranked = this.rankSequences(
        await this.findSequences(manager, language, word),
      );
      const chosen = ranked.slice(0, limit);
      const senses = await this.loadSenses(manager, {
        known: attestedByForm,
        language,
        sequences: chosen,
      });
      const sequences: MorphemeSequence[] = chosen.map((sequence) => ({
        affixUsage: sequence.affixUsage,
        morphemes: sequence.morphemes.map((morpheme) => ({
          form: morpheme.form,
          kind: morpheme.kind,
          morphemeId: morpheme.morphemeId,
          senses:
            morpheme.kind === "root"
              ? (senses.root.get(morpheme.form) ?? [])
              : (senses.affix.get(morpheme.morphemeId) ?? []),
        })),
        stated: sequence.stated,
      }));

      return {
        attested: attestedRows.length > 0,
        attestedSenses: attestedByForm.get(word) ?? [],
        language,
        sequences,
        sequencesFound: ranked.length,
        truncated: ranked.length > chosen.length,
        word,
      };
    });
  }

  /** Builds a sequence, its affixUsage the usage of its non-root pieces. */
  plainSequence(
    morphemes: PlainSequence["morphemes"],
    stated: boolean,
  ): PlainSequence {
    return {
      affixUsage: morphemes.reduce(
        (total, { kind, usage }) => (kind === "root" ? total : total + usage),
        0,
      ),
      morphemes,
      stated,
    };
  }

  /** Drops the whole word as one root only when an etymology states a breakdown. */
  preferDecomposed(sequences: readonly PlainSequence[]): PlainSequence[] {
    return sequences.some(
      ({ morphemes, stated }) => stated && morphemes.length > 1,
    )
      ? sequences.filter(({ morphemes }) => morphemes.length > 1)
      : [...sequences];
  }

  /** Orders sequences: stated first, then fewest morphemes, most used affixes, key. */
  rankSequences(sequences: readonly PlainSequence[]): PlainSequence[] {
    return sequences.toSorted(
      (a, b) =>
        Number(b.stated) - Number(a.stated) ||
        a.morphemes.length - b.morphemes.length ||
        b.affixUsage - a.affixUsage ||
        this.readings.compareForms(this.sequenceKey(a), this.sequenceKey(b)),
    );
  }

  /** The pieces of a sequence as one string, which names it. */
  sequenceKey(sequence: PlainSequence): string {
    return sequence.morphemes
      .map(({ form, kind }) => `${kind}:${form}`)
      .join("|");
  }

  /** Reads a split as a sequence, prefixes then root then suffixes. */
  splitSequence(split: Split, root: RootForm): PlainSequence {
    return this.plainSequence(
      [
        ...split.prefixes.map((piece) => this.plainAffix(piece)),
        {
          form: root.form,
          kind: "root",
          morphemeId: root.morphemeId,
          usage: 0,
        },
        ...split.suffixes.map((piece) => this.plainAffix(piece)),
      ],
      false,
    );
  }

  /** Every way to peel up to `maximumAffixes` known affixes off the word. */
  splitWord(
    word: string,
    affixes: readonly Affix[],
    maximumAffixes: number,
  ): Split[] {
    const prefixes = affixes.filter(({ kind }) => kind === "prefix");
    const suffixes = affixes.filter(({ kind }) => kind === "suffix");
    const splits = new Map<string, Split>();

    for (const [front, rest] of this.peelPrefixes(
      word,
      prefixes,
      maximumAffixes,
    )) {
      for (const [back, root] of this.peelSuffixes(
        rest,
        suffixes,
        maximumAffixes - front.length,
      )) {
        if (root.length >= MINIMUM_ROOT_LENGTH) {
          const key = [...front, ...back, root]
            .map((piece) =>
              typeof piece === "string" ? piece : `${piece.kind}:${piece.form}`,
            )
            .join("|");

          splits.set(key, { prefixes: front, root, suffixes: back });
        }
      }
    }

    return [...splits.values()];
  }

  /** Reads sense rows into senses by form; a row with no sense adds none. */
  wordSensesByForm(rows: readonly WordSenseRow[]): Map<string, WordSense[]> {
    const byForm = new Map<string, WordSense[]>();

    for (const row of rows) {
      const senses = byForm.get(row.form) ?? [];

      if (row.senseId !== null && row.gloss !== null && row.position !== null) {
        senses.push({
          etymologyNumber: row.etymologyNumber,
          examples: row.examples ?? [],
          gloss: row.gloss,
          partOfSpeech: row.partOfSpeech,
          position: row.position,
          senseId: row.senseId,
          source: "lexicon",
          wordId: row.wordId,
        });
      }

      byForm.set(row.form, senses);
    }

    return byForm;
  }
}
