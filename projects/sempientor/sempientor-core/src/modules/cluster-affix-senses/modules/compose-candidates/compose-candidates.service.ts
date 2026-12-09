import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  AFFIX_PARTS_OF_SPEECH,
  BASES_SQL,
  BATCH_SIZE,
  CANDIDATES_SQL,
  COMPOSABLE_KINDS,
  composeCandidatesInputSchema,
  PARTS_SQL,
  SENSES_SQL,
  SURVEY_SQL,
} from "./compose-candidates.constants";
import { deriveCandidates } from "./compose-candidates.utilities";

import type {
  AffixSenseProfile,
  Base,
  ComposeCandidatesInput,
  ComposeCandidatesSummary,
  Derivation,
  SenseComposition,
} from "./compose-candidates.types";
import type { EntityManager } from "typeorm";

/**
 * Composes candidate forms for a morphological survey by applying each affix
 * sense to the attested roots whose part of speech its members' bases show it
 * selects. A form keeps the derivation that first reached it and is never rewritten.
 */
@Injectable()
export class ComposeCandidatesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes derivations in batches; a form the survey holds keeps its parts. */
  private async insertDerivations(
    manager: EntityManager,
    surveyId: string,
    derivations: readonly Derivation[],
  ): Promise<{ created: number; existing: number }> {
    let created = 0;

    for (let start = 0; start < derivations.length; start += BATCH_SIZE) {
      const batch = derivations.slice(start, start + BATCH_SIZE);
      const added = await manager.query<{ form: string; id: string }[]>(
        CANDIDATES_SQL,
        [surveyId, batch.map(({ form }) => form)],
      );
      const idByForm = new Map(added.map(({ form, id }) => [form, id]));
      const parts = batch.flatMap(({ form, parts: entries }) => {
        const id = idByForm.get(form);

        return id === undefined ? [] : entries.map((part) => ({ id, ...part }));
      });

      await manager.query(PARTS_SQL, [
        parts.map(({ id }) => id),
        parts.map(({ position }) => position),
        parts.map(({ morphemeId }) => morphemeId),
        parts.map(({ senseId }) => senseId),
      ]);
      created += added.length;
    }

    return { created, existing: derivations.length - created };
  }

  // 🌎 Public Methods

  /** Composes the survey's candidates, heaviest senses first, so an ambiguous form keeps its first derivation. */
  async composeCandidates(
    input: ComposeCandidatesInput = {},
  ): Promise<ComposeCandidatesSummary> {
    const { form, language } = composeCandidatesInputSchema.parse(input);
    const parameters = form === undefined ? { language } : { form, language };

    return this.dataSource.transaction(async (manager) => {
      const surveys = await manager.query<{ id: string }[]>(SURVEY_SQL, [
        JSON.stringify(parameters),
      ]);
      const [survey] = surveys;

      if (survey === undefined) {
        throw new Error("The survey upsert returned no row");
      }

      const surveyId = survey.id;
      const profiles = await manager.query<AffixSenseProfile[]>(SENSES_SQL, [
        language,
        form ?? null,
        AFFIX_PARTS_OF_SPEECH,
        COMPOSABLE_KINDS,
      ]);
      const senses: SenseComposition[] = [];
      let sensesSkipped = 0;

      for (const profile of profiles) {
        if (profile.selects.length === 0) {
          sensesSkipped += 1;
          continue;
        }

        const bases = await manager.query<Base[]>(BASES_SQL, [
          language,
          profile.selects,
        ]);
        const written = await this.insertDerivations(
          manager,
          surveyId,
          deriveCandidates(profile, bases),
        );

        senses.push({ ...profile, ...written });
      }

      return {
        candidatesCreated: senses.reduce(
          (sum, { created }) => sum + created,
          0,
        ),
        candidatesExisting: senses.reduce(
          (sum, { existing }) => sum + existing,
          0,
        ),
        senses,
        sensesSkipped,
        surveyId,
      };
    });
  }
}
