import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  DICTIONARY_SENSES_SQL,
  diffAffixSensesInputSchema,
  INDUCED_SENSES_SQL,
  MATCH_THRESHOLD,
  MIN_TOKEN_LENGTH,
  STOP_WORDS,
} from "./diff-affix-senses.constants";

import type {
  AffixDiff,
  DiffAffixSensesInput,
  DiffAffixSensesSummary,
  InducedRow,
  InducedSense,
  SenseMatch,
  SenseMatching,
} from "./diff-affix-senses.types";

/**
 * Compares each affix's induced senses with the glosses of the dictionary's own
 * entries for it, by the content words they share, and reports every affix
 * whose senses do not pair off. It reads only; it never calls the model.
 */
@Injectable()
export class DiffAffixSensesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The share of all the content words of two texts that both have. */
  private agreement(first: string, second: string): number {
    const left = this.contentWords(first);
    const right = this.contentWords(second);
    const shared = [...left].filter((word) => right.has(word)).length;
    const total = new Set([...left, ...right]).size;

    return total === 0 ? 0 : shared / total;
  }

  /** The distinct content words of a text, lowercased. */
  private contentWords(text: string): Set<string> {
    const words = text.toLowerCase().match(/[a-z]+/g) ?? [];

    return new Set(
      words.filter(
        (word) => word.length >= MIN_TOKEN_LENGTH && !STOP_WORDS.has(word),
      ),
    );
  }

  /** Compares one affix's induced senses with its dictionary glosses. */
  private diffAffix(
    { form, kind }: { form: string; kind: string },
    rows: InducedRow[],
    glosses: string[],
  ): AffixDiff {
    const defined: InducedSense[] = rows.flatMap(({ definition, position }) =>
      definition === null ? [] : [{ definition, position }],
    );
    const undefinedSenses = rows.length - defined.length;
    const { matches, unmatchedDictionary, unmatchedInduced } = this.matchSenses(
      defined,
      glosses,
    );

    return {
      dictionarySenses: glosses.length,
      diverges:
        unmatchedDictionary.length > 0 ||
        unmatchedInduced.length > 0 ||
        undefinedSenses > 0,
      form,
      inducedSenses: rows.length,
      kind,
      matches,
      undefinedSenses,
      unmatchedDictionary,
      unmatchedInduced,
    };
  }

  /**
   * Pairs induced definitions with dictionary glosses, strongest agreement first,
   * each used once; pairs under the threshold stay unmatched on both sides.
   */
  private matchSenses(
    induced: readonly InducedSense[],
    glosses: readonly string[],
  ): SenseMatching {
    const usedInduced = new Set<InducedSense>();
    const usedGlosses = new Set<number>();
    const matches: SenseMatch[] = [];

    for (const { gloss, glossIndex, score, sense } of this.rankedPairs(
      induced,
      glosses,
    )) {
      if (usedInduced.has(sense) || usedGlosses.has(glossIndex)) {
        continue;
      }

      usedInduced.add(sense);
      usedGlosses.add(glossIndex);
      matches.push({
        dictionaryGloss: gloss,
        inducedDefinition: sense.definition,
        inducedPosition: sense.position,
        score,
      });
    }

    return {
      matches,
      unmatchedDictionary: glosses.filter(
        (_gloss, index) => !usedGlosses.has(index),
      ),
      unmatchedInduced: induced.filter((sense) => !usedInduced.has(sense)),
    };
  }

  /** Every pair that agrees enough, strongest first, ties to the earlier sense and gloss. */
  private rankedPairs(
    induced: readonly InducedSense[],
    glosses: readonly string[],
  ): {
    gloss: string;
    glossIndex: number;
    score: number;
    sense: InducedSense;
  }[] {
    return induced
      .flatMap((sense, inducedIndex) =>
        glosses.map((gloss, glossIndex) => ({
          gloss,
          glossIndex,
          inducedIndex,
          score: this.agreement(sense.definition, gloss),
          sense,
        })),
      )
      .filter(({ score }) => score >= MATCH_THRESHOLD)
      .toSorted(
        (a, b) =>
          b.score - a.score ||
          a.inducedIndex - b.inducedIndex ||
          a.glossIndex - b.glossIndex,
      );
  }

  // 🌎 Public Methods

  /**
   * Diffs the induced senses of each affix against the dictionary's own
   * entries for it. Affixes with no induced senses are not reported.
   */
  async diffAffixSenses(
    input: DiffAffixSensesInput = {},
  ): Promise<DiffAffixSensesSummary> {
    const checked = diffAffixSensesInputSchema.parse(input);
    const parameters = [
      checked.language,
      checked.form ?? null,
      checked.kind ?? null,
    ];
    const induced = await this.dataSource.query<InducedRow[]>(
      INDUCED_SENSES_SQL,
      parameters,
    );
    const dictionary = await this.dataSource.query<
      { gloss: string; morphemeId: string }[]
    >(DICTIONARY_SENSES_SQL, parameters);
    const byAffix = new Map<
      string,
      { form: string; kind: string; rows: InducedRow[] }
    >();

    for (const row of induced) {
      const { form, kind, morphemeId } = row;
      const entry = byAffix.get(morphemeId) ?? { form, kind, rows: [] };

      entry.rows.push(row);
      byAffix.set(morphemeId, entry);
    }

    const affixes = [...byAffix].map(([morphemeId, { form, kind, rows }]) =>
      this.diffAffix(
        { form, kind },
        rows,
        dictionary
          .filter((entry) => entry.morphemeId === morphemeId)
          .map(({ gloss }) => gloss),
      ),
    );
    const diverging = affixes.filter(({ diverges }) => diverges).length;

    return { affixes, agreeing: affixes.length - diverging, diverging };
  }
}
