import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { AFFIX_PARTS_OF_SPEECH } from "../../../../cluster-affix-senses.constants";
import { DEPTH_LIMIT } from "../../compose-candidates.constants";

import {
  AFFIX_SENSES_SQL,
  AFFIXES_SQL,
  morphemizeWordInputSchema,
  ROOTS_SQL,
  SPLIT_PARTS_SQL,
  WORD_SENSES_SQL,
} from "./morphemize-word.constants";
import {
  affixForms,
  caseVariants,
  groupSplitParts,
  mergeSequences,
  preferDecomposed,
  rankSequences,
  splitSequence,
  splitWord,
  wordSensesByForm,
} from "./morphemize-word.utilities";

import type {
  Affix,
  AffixSense,
  MorphemeSequence,
  MorphemizedWord,
  MorphemizeWordInput,
  PlainSequence,
  RootForm,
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

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every sequence the word has: those etymology states and those that spell it. */
  private async findSequences(
    manager: EntityManager,
    language: string,
    word: string,
  ): Promise<PlainSequence[]> {
    const wordSplits = groupSplitParts(
      await manager.query<SplitPartRow[]>(SPLIT_PARTS_SQL, [
        language,
        caseVariants([word]),
        AFFIX_PARTS_OF_SPEECH,
      ]),
    );
    const affixes = await manager.query<Affix[]>(AFFIXES_SQL, [
      language,
      affixForms(word),
    ]);
    const splits = splitWord(word, affixes, DEPTH_LIMIT);
    const roots = await manager.query<RootForm[]>(ROOTS_SQL, [
      language,
      caseVariants([...new Set(splits.map(({ root }) => root))]),
      AFFIX_PARTS_OF_SPEECH,
    ]);
    const rootByForm = new Map(roots.map((root) => [root.form, root]));
    const segmented = splits.flatMap((split) => {
      const root = rootByForm.get(split.root);

      return root === undefined ? [] : [splitSequence(split, root)];
    });

    return preferDecomposed(mergeSequences([...wordSplits, ...segmented]));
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
            caseVariants(missing),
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
      root: new Map([...known, ...wordSensesByForm(wordRows)]),
    };
  }

  // 🌎 Public Methods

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
        [language, caseVariants([word]), AFFIX_PARTS_OF_SPEECH],
      );
      const attestedByForm = wordSensesByForm(attestedRows);
      const ranked = rankSequences(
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
}
