import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  DICTIONARY_SENSES_SQL,
  diffAffixSensesInputSchema,
  INDUCED_SENSES_SQL,
} from "./diff-affix-senses.constants";
import { matchSenses } from "./diff-affix-senses.utilities";

import type {
  AffixDiff,
  DiffAffixSensesInput,
  DiffAffixSensesSummary,
  InducedRow,
  InducedSense,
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
    const { matches, unmatchedDictionary, unmatchedInduced } = matchSenses(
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
