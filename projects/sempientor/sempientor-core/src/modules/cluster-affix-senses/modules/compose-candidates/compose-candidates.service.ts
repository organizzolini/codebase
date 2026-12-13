import { Injectable } from "@nestjs/common";

import { affixKinds, DataSource } from "@codebase/sempientor-db";

import { AFFIX_PARTS_OF_SPEECH } from "../../cluster-affix-senses.constants";

import {
  BASES_SQL,
  BATCH_SIZE,
  CANDIDATES_SQL,
  composeCandidatesInputSchema,
  OCCUPANCIES_SQL,
  OCCUPANCY_COUNTS_SQL,
  PARTS_SQL,
  READING_BASES_SQL,
  READING_COUNT_SQL,
  READING_PARTS_SQL,
  READING_SENSES_SQL,
  READINGS_SQL,
  REPEATED_PAIRS_SQL,
  SENSES_SQL,
  SURVEY_SQL,
} from "./compose-candidates.constants";
import {
  compareForms,
  composeReadings,
  deriveCandidates,
  readingParts,
  stackCandidates,
} from "./compose-candidates.utilities";

import type {
  AffixSenseProfile,
  Base,
  ComposeCandidatesInput,
  ComposeCandidatesSummary,
  Derivation,
  Reading,
  ReadingBase,
  ReadingSense,
  SenseComposition,
} from "./compose-candidates.types";
import type { EntityManager } from "typeorm";

/**
 * Composes candidate forms for a morphological survey by applying each affix
 * sense to the attested roots whose part of speech its members' bases show it
 * selects. A form keeps the derivation that first reached it, and is linked to the words spelled as it.
 */
@Injectable()
export class ComposeCandidatesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Composes every depth, each from the forms the one before reached. */
  private async composeDepths(
    manager: EntityManager,
    request: {
      language: string;
      maximumCandidatesPerSense: number;
      maximumDepth: number;
      productive: readonly AffixSenseProfile[];
      surveyId: string;
    },
  ): Promise<SenseComposition[]> {
    const { productive, surveyId } = request;
    const senses: SenseComposition[] = [];
    const seen = new Set<string>();
    let frontier: Derivation[] = [];

    for (let depth = 1; depth <= request.maximumDepth; depth += 1) {
      const reached = new Map<string, Derivation>();

      for (const profile of productive) {
        const composition = await this.composeSense(manager, {
          depth,
          frontier,
          language: request.language,
          limit: request.maximumCandidatesPerSense,
          profile,
          seen: (form) => seen.has(form) || reached.has(form),
          surveyId,
        });

        for (const candidate of composition.candidates) {
          reached.set(candidate.form, candidate);
        }

        senses.push(composition.sense);
      }

      frontier = [...reached.values()];

      for (const reachedForm of reached.keys()) {
        seen.add(reachedForm);
      }
    }

    return senses;
  }

  /** Applies every sense of every affix to the bases, keeping the readings that repeat no morpheme. */
  private async composeReadingsOf(
    manager: EntityManager,
    request: {
      form: string | undefined;
      language: string;
      limit: number;
      minimumProductivity: number;
    },
  ): Promise<Reading[]> {
    const senses = await manager.query<ReadingSense[]>(READING_SENSES_SQL, [
      request.language,
      request.form ?? null,
      ["prefix", "suffix"],
      request.minimumProductivity,
    ]);
    const bases = await manager.query<ReadingBase[]>(READING_BASES_SQL, [
      request.language,
    ]);
    const readings: Reading[] = [];

    for (const sense of senses) {
      const composed = composeReadings(sense, bases, request.limit);
      const repeated = await manager.query<
        { affixId: string; rootId: string }[]
      >(REPEATED_PAIRS_SQL, [
        composed.readings.map(({ base }) => base.morphemeId),
        composed.readings.map(() => sense.morphemeId),
      ]);
      const skipped = new Set(repeated.map(({ rootId }) => rootId));

      readings.push(
        ...composed.readings.filter(
          ({ base }) => !skipped.has(base.morphemeId),
        ),
      );
    }

    return readings;
  }

  /** Composes and writes one sense at one depth. */
  private async composeSense(
    manager: EntityManager,
    request: {
      depth: number;
      frontier: readonly Derivation[];
      language: string;
      limit: number;
      profile: AffixSenseProfile;
      seen: (form: string) => boolean;
      surveyId: string;
    },
  ): Promise<{ candidates: Derivation[]; sense: SenseComposition }> {
    const { depth, profile, surveyId } = request;
    const derived = await this.derive(manager, request);
    // A form an earlier sense or depth reached is already written, and not counted again.
    const candidates = derived.candidates.filter(
      ({ form }) => !request.seen(form),
    );
    const { truncated } = derived;
    const written = await this.insertDerivations(manager, surveyId, candidates);

    return {
      candidates,
      sense: { ...profile, ...written, depth, truncated },
    };
  }

  /** Counts the survey's readings. */
  private async countReadings(
    manager: EntityManager,
    surveyId: string,
  ): Promise<number> {
    const [row] = await manager.query<{ count: number }[]>(READING_COUNT_SQL, [
      surveyId,
    ]);

    return row?.count ?? 0;
  }

  /** The sense applied to roots at depth one, or to the forms the last depth reached, up to the cap. */
  private async derive(
    manager: EntityManager,
    request: {
      depth: number;
      frontier: readonly Derivation[];
      language: string;
      limit: number;
      profile: AffixSenseProfile;
    },
  ): Promise<{ candidates: Derivation[]; truncated: boolean }> {
    const { depth, frontier, language, limit, profile } = request;

    if (depth > 1) {
      const bases = frontier
        .filter(({ produces }) =>
          produces.some((partOfSpeech) =>
            profile.selects.includes(partOfSpeech),
          ),
        )
        .toSorted((a, b) => compareForms(a.form, b.form));

      return {
        candidates: stackCandidates(profile, bases.slice(0, limit)),
        truncated: bases.length > limit,
      };
    }

    // One row past the cap shows that bases were left out.
    const bases = await manager.query<Base[]>(BASES_SQL, [
      language,
      profile.selects,
      limit + 1,
    ]);

    return {
      candidates: deriveCandidates(profile, bases.slice(0, limit)),
      truncated: bases.length > limit,
    };
  }

  /** The survey for the parameters, created once. */
  private async findSurvey(
    manager: EntityManager,
    parameters: object,
  ): Promise<string> {
    const [survey] = await manager.query<{ id: string }[]>(SURVEY_SQL, [
      JSON.stringify(parameters),
    ]);

    if (survey === undefined) {
      throw new Error("The survey upsert returned no row");
    }

    return survey.id;
  }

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
        parts.map(({ rootId }) => rootId),
        parts.map(({ affixId }) => affixId),
        parts.map(({ senseId }) => senseId),
      ]);
      created += added.length;
    }

    return { created, existing: derivations.length - created };
  }

  /** Writes readings in batches, with their parts; a reading the survey holds keeps its row. */
  private async insertReadings(
    manager: EntityManager,
    request: {
      language: string;
      readings: readonly Reading[];
      surveyId: string;
    },
  ): Promise<void> {
    const { language, readings, surveyId } = request;

    for (let start = 0; start < readings.length; start += BATCH_SIZE) {
      const batch = readings.slice(start, start + BATCH_SIZE);
      const parts = batch.flatMap((reading) =>
        readingParts(reading).map((part, position) => ({
          ...part,
          form: reading.form,
          partsKey: reading.partsKey,
          position,
        })),
      );

      await manager.query(READINGS_SQL, [
        surveyId,
        language,
        batch.map(({ form }) => form),
        batch.map(({ partsKey }) => partsKey),
        batch.map(({ breaksSpelling }) => breaksSpelling),
        batch.map(({ matches }) => matches),
      ]);
      await manager.query(READING_PARTS_SQL, [
        surveyId,
        parts.map(({ form }) => form),
        parts.map(({ partsKey }) => partsKey),
        parts.map(({ position }) => position),
        parts.map(({ morphemeId }) => morphemeId),
        parts.map(({ senseId }) => senseId),
      ]);
    }
  }

  /** Links every candidate of the survey to the attested words spelled as it, and counts occupied and gap forms. */
  private async linkOccupants(
    manager: EntityManager,
    surveyId: string,
    language: string,
  ): Promise<{
    candidatesGap: number;
    candidatesOccupied: number;
    occupanciesCreated: number;
  }> {
    const added = await manager.query<{ id: string }[]>(OCCUPANCIES_SQL, [
      surveyId,
      language,
    ]);
    const [counts] = await manager.query<{ gap: number; occupied: number }[]>(
      OCCUPANCY_COUNTS_SQL,
      [surveyId],
    );

    return {
      candidatesGap: counts?.gap ?? 0,
      candidatesOccupied: counts?.occupied ?? 0,
      occupanciesCreated: added.length,
    };
  }

  // 🌎 Public Methods

  /** Composes the survey's candidates one depth at a time, shallowest first and heaviest sense first, so a form keeps its first derivation. */
  async composeCandidates(
    input: ComposeCandidatesInput = {},
  ): Promise<ComposeCandidatesSummary> {
    const { form, language, ...limits } =
      composeCandidatesInputSchema.parse(input);
    // Numbers only: the weights themselves are read from the data, not stored.
    const parameters = {
      ...(form === undefined ? {} : { form }),
      language,
      ...limits,
    };

    return this.dataSource.transaction(async (manager) => {
      const surveyId = await this.findSurvey(manager, parameters);
      const readingsBefore = await this.countReadings(manager, surveyId);

      await this.insertReadings(manager, {
        language,
        readings: await this.composeReadingsOf(manager, {
          form,
          language,
          limit: limits.maximumCandidatesPerSense,
          minimumProductivity: limits.minimumProductivity,
        }),
        surveyId,
      });

      const readingsTotal = await this.countReadings(manager, surveyId);
      const profiles = await manager.query<AffixSenseProfile[]>(SENSES_SQL, [
        language,
        form ?? null,
        AFFIX_PARTS_OF_SPEECH,
        affixKinds,
      ]);
      const selecting = profiles.filter(({ selects }) => selects.length > 0);
      const productive = selecting.filter(
        ({ weight }) => weight >= limits.minimumProductivity,
      );
      const senses = await this.composeDepths(manager, {
        ...limits,
        language,
        productive,
        surveyId,
      });

      const occupancy = await this.linkOccupants(manager, surveyId, language);

      return {
        ...occupancy,
        candidatesCreated: senses.reduce(
          (sum, { created }) => sum + created,
          0,
        ),
        candidatesExisting: senses.reduce(
          (sum, { existing }) => sum + existing,
          0,
        ),
        readingsCreated: readingsTotal - readingsBefore,
        readingsTotal,
        senses,
        sensesSkipped: profiles.length - selecting.length,
        sensesUnproductive: selecting.length - productive.length,
        surveyId,
      };
    });
  }
}
