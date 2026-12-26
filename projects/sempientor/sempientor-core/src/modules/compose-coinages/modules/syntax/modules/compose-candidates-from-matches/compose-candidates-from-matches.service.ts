import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  AFFIX_KINDS,
  AFFIX_PARTS_OF_SPEECH,
} from "../../../../../discover-affixes/discover-affixes.constants";
import { EMBEDDING_COLUMN_WIDTH } from "../../../../../embed-senses/embed-senses.constants";
import { VectorsService } from "../../../../../embed-senses/modules/vectors/vectors.service";
import { EMBED_BATCH_SIZE, MODEL } from "../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";
import { ScoreWordlikenessService } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service";
import {
  AFFIX_SENSE_PROFILES_SQL,
  MeaningEmbeddingCountError,
} from "../../../../compose-coinages.constants";
import { ComposeReadingsService } from "../../../compose-readings/compose-readings.service";
import { DescribePartsService } from "../../../define-coinages/modules/describe-parts/describe-parts.service";

import {
  ATTESTED_SQL,
  composeFromMatchesInputSchema,
  CORPUS_ATTESTED_SQL,
  DEFINITIONS_SQL,
  FLOOR_TOLERANCE,
  MeaningJudgeCountError,
  NEIGHBOR_SENSES_SQL,
  NEIGHBOR_SLACK,
  PRONUNCIATIONS_SQL,
} from "./compose-candidates-from-matches.constants";
import { ScreenCandidatesService } from "./modules/screen-candidates/screen-candidates.service";

import type { Model } from "../../../../../model/model.types";
import type { SimilarSense } from "../../../../../similar-senses/similar-senses.types";
import type { WordlikenessModel } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.types";
import type { AffixSenseProfile } from "../../../../compose-coinages.types";
import type {
  CandidateMeaning,
  ComposedCandidate,
  ComposedCandidates,
  ComposeFromMatchesInput,
  MeaningJudge,
  Neighbor,
  Occupant,
  RawCandidate,
} from "./compose-candidates-from-matches.types";

/**
 * Composes candidate words from matched roots and affixes in memory, with
 * nothing written, and screens them cheapest first: form blocking, then
 * wordlikeness, then the similar senses of a different word. A candidate that
 * fails is kept and flagged. A judge, if given, decides meaning blocking.
 */
@Injectable()
export class ComposeCandidatesFromMatchesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly readings: ComposeReadingsService,
    private readonly scoreWordlikeness: ScoreWordlikenessService,
    private readonly similarSenses: SimilarSensesService,
    private readonly describePartsService: DescribePartsService,
    private readonly screenCandidatesService: ScreenCandidatesService,
    private readonly vectorsService: VectorsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The induced definitions of the senses applied, by sense id. */
  private async definitionsOf(
    profiles: readonly AffixSenseProfile[],
  ): Promise<Map<string, null | string>> {
    const rows = await this.dataSource.query<
      { definition: null | string; id: string }[]
    >(DEFINITIONS_SQL, [profiles.map(({ senseId }) => senseId)]);

    return new Map(rows.map(({ definition, id }) => [id, definition]));
  }

  /** The vectors of the candidates' descriptions, one each, in the width the column holds. */
  private async embedDescriptions(
    slice: readonly RawCandidate[],
  ): Promise<number[][]> {
    const descriptions = slice.map((candidate) =>
      this.describePartsService.describeParts(
        this.screenCandidatesService.partRows(candidate),
      ),
    );
    const { output } = await this.model.embed(descriptions, {
      dimensions: EMBEDDING_COLUMN_WIDTH,
    });

    this.vectorsService.assertVectorWidth(
      output.vectors,
      EMBEDDING_COLUMN_WIDTH,
    );

    return output.vectors;
  }

  /** What a candidate's description is nearest to, from the senses around its point. */
  private meaningOf(
    candidate: RawCandidate,
    found: {
      neighbors: number;
      senses: Neighbor[];
      similar: readonly SimilarSense[];
    },
  ): CandidateMeaning & { form: string } {
    const neighbors = this.screenCandidatesService.selectNeighbors({
      count: found.neighbors,
      rootForms: candidate.parts
        .filter(({ kind }) => kind === "root")
        .map(({ form }) => form),
      senses: found.senses,
      similar: found.similar,
    });

    return {
      description: this.describePartsService.describeParts(
        this.screenCandidatesService.partRows(candidate),
      ),
      form: candidate.form,
      nearestSimilarity: neighbors[0]?.similarity ?? null,
      neighbors,
    };
  }

  /** The stored senses behind the similar ones, with their words. */
  private async neighborSenses(
    similar: readonly SimilarSense[],
  ): Promise<Neighbor[]> {
    return this.dataSource.query<Neighbor[]>(NEIGHBOR_SENSES_SQL, [
      similar.map(({ senseId }) => senseId),
    ]);
  }

  /** Embeds the descriptions and finds each one's nearest senses of other words. */
  private async neighborsOf(
    candidates: readonly RawCandidate[],
    neighbors: number,
  ): Promise<(CandidateMeaning & { form: string })[]> {
    const meanings: (CandidateMeaning & { form: string })[] = [];

    for (const slice of this.screenCandidatesService.chunk(
      candidates,
      EMBED_BATCH_SIZE,
    )) {
      const vectors = await this.embedDescriptions(slice);

      for (const [index, candidate] of slice.entries()) {
        const point = vectors[index];

        if (point === undefined) {
          throw new MeaningEmbeddingCountError(slice.length, vectors.length);
        }

        const similar = await this.similarSenses.findSimilar({
          count: neighbors + NEIGHBOR_SLACK,
          point,
        });

        meanings.push(
          this.meaningOf(candidate, {
            neighbors,
            senses: await this.neighborSenses(similar),
            similar,
          }),
        );
      }
    }

    return meanings;
  }

  /** The affix senses to apply: of the matched affixes, with bases to attach to and enough members, heaviest first. */
  private async profilesOf(request: {
    affixes: readonly { form: string; morphemeId: string }[];
    language: string;
    minimumProductivity: number;
  }): Promise<AffixSenseProfile[]> {
    // A matched affix carries its affix id as its morpheme id.
    const wanted = new Set(request.affixes.map(({ morphemeId }) => morphemeId));
    const profiles: AffixSenseProfile[] = [];

    for (const form of new Set(request.affixes.map((affix) => affix.form))) {
      profiles.push(
        ...(await this.dataSource.query<AffixSenseProfile[]>(
          AFFIX_SENSE_PROFILES_SQL,
          [request.language, form, AFFIX_PARTS_OF_SPEECH, AFFIX_KINDS],
        )),
      );
    }

    return profiles
      .filter(
        ({ affixId, selects, weight }) =>
          wanted.has(affixId) &&
          selects.length > 0 &&
          weight >= request.minimumProductivity,
      )
      .toSorted((a, b) => this.screenCandidatesService.compareProfiles(a, b));
  }

  /** The derivations as candidates in rank order, each with its affix sense's induced definition; none when nothing composes. */
  private async rankedFor(request: {
    affixes: Parameters<
      ScreenCandidatesService["rankCandidates"]
    >[0]["affixes"];
    maximumDepth: number;
    profiles: readonly AffixSenseProfile[];
    roots: Parameters<ScreenCandidatesService["rankCandidates"]>[0]["roots"];
  }): Promise<RawCandidate[]> {
    const { maximumDepth, ...matched } = request;
    const derivations = this.screenCandidatesService.composeDerivations({
      maximumDepth,
      profiles: request.profiles,
      readings: this.readings,
      roots: request.roots,
    });

    if (derivations.length === 0) {
      return [];
    }

    return this.screenCandidatesService.rankCandidates({
      ...matched,
      definitions: await this.definitionsOf(request.profiles),
      derivations,
    });
  }

  /** One candidate with its score and whether it is at or below the floor. */
  private scoreCandidate(
    candidate: ComposedCandidate,
    request: {
      minimumWordlikeness: number | undefined;
      model: WordlikenessModel;
      said: ReadonlyMap<string, readonly string[]>;
    },
  ): ComposedCandidate {
    const sound = this.screenCandidatesService.transcribe(
      candidate.parts,
      request.said,
    );

    if (sound === undefined) {
      return {
        ...candidate,
        reasons: [...candidate.reasons, "no-pronunciation"],
      };
    }

    const { score, unseen } = this.scoreWordlikeness.scoreSyllables(
      request.model,
      sound.syllables,
    );
    const floor = request.minimumWordlikeness ?? request.model.floor;
    const belowFloor = score <= floor * FLOOR_TOLERANCE;

    return {
      ...candidate,
      flags: { ...candidate.flags, belowFloor },
      phonotactics: { score, transcription: sound.transcription, unseen },
      reasons: belowFloor
        ? [...candidate.reasons, "below-floor"]
        : candidate.reasons,
    };
  }

  /** The best ranked candidates through the form and sound screens, in that order. */
  private async screenCheap(
    ranked: readonly RawCandidate[],
    parsed: ReturnType<typeof composeFromMatchesInputSchema.parse>,
  ): Promise<ComposedCandidate[]> {
    const formed = await this.screenForm(
      ranked.slice(0, parsed.maximumCandidates),
      parsed.language,
      parsed.minimumOccurrences,
    );

    return this.screenSound(formed, parsed.minimumWordlikeness);
  }

  /** Form blocking: the lexicon words and corpus counts attesting each candidate, in its order. */
  private async screenForm(
    candidates: readonly RawCandidate[],
    language: string,
    minimumOccurrences: number,
  ): Promise<ComposedCandidate[]> {
    const forms = candidates.map(({ form }) => form);
    const rows = await this.dataSource.query<(Occupant & { form: string })[]>(
      ATTESTED_SQL,
      [language, forms],
    );
    const corpus = await this.dataSource.query<
      { form: string; occurrences: number }[]
    >(CORPUS_ATTESTED_SQL, [language, forms, minimumOccurrences]);

    return candidates.map((candidate) => {
      const occupants = rows
        .filter(({ form }) => form === candidate.form)
        .map(({ partOfSpeech, wordId }) => ({ partOfSpeech, wordId }));
      const corpusOccurrences =
        corpus.find(({ form }) => form === candidate.form)?.occurrences ?? null;
      const attested = occupants.length > 0 || corpusOccurrences !== null;

      return {
        ...candidate,
        corpusOccurrences,
        flags: { attested, belowFloor: null, blockedByMeaning: null },
        meaning: null,
        occupants,
        phonotactics: { score: null, transcription: null, unseen: null },
        reasons: attested ? ["attested"] : [],
      };
    });
  }

  /** Meaning: the nearest senses of other words for the best fitting survivors, up to the check limit, and the judge's verdict on them. */
  private async screenMeaning(
    candidates: readonly ComposedCandidate[],
    request: { limit: number; neighbors: number },
    judge: MeaningJudge | undefined,
  ): Promise<ComposedCandidate[]> {
    const survivors = candidates
      .filter(({ flags }) => !flags.attested && flags.belowFloor !== true)
      .slice(0, request.limit);

    if (survivors.length === 0) {
      return [...candidates];
    }

    const meanings = await this.neighborsOf(survivors, request.neighbors);
    const verdicts = judge === undefined ? [] : await judge(meanings);

    if (judge !== undefined && verdicts.length !== meanings.length) {
      throw new MeaningJudgeCountError(meanings.length, verdicts.length);
    }

    const checked = new Map(
      meanings.map((meaning, index) => [
        meaning.form,
        { meaning, verdict: verdicts[index] },
      ]),
    );

    return candidates.map((candidate) => {
      const result = checked.get(candidate.form);

      if (result === undefined) {
        return candidate;
      }

      const blocked =
        result.verdict === undefined ? null : result.verdict.length > 0;

      return {
        ...candidate,
        flags: { ...candidate.flags, blockedByMeaning: blocked },
        meaning: {
          description: result.meaning.description,
          nearestSimilarity: result.meaning.nearestSimilarity,
          neighbors: result.meaning.neighbors,
        },
        reasons:
          blocked === true
            ? [...candidate.reasons, "blocked-by-meaning"]
            : candidate.reasons,
      };
    });
  }

  /** Wordlikeness: each unattested candidate said as its parts are, scored by the learned model; one with no pronunciation gets no score. */
  private async screenSound(
    candidates: readonly ComposedCandidate[],
    minimumWordlikeness: number | undefined,
  ): Promise<ComposedCandidate[]> {
    const pool = candidates.filter(({ flags }) => !flags.attested);

    if (pool.length === 0) {
      return [...candidates];
    }

    const model = await this.scoreWordlikeness.loadModel();
    const rows = await this.dataSource.query<
      { ipa: string; senseId: string }[]
    >(PRONUNCIATIONS_SQL, [
      pool.flatMap(({ parts }) => parts.map((part) => part.matchedSenseId)),
    ]);
    const said = new Map<string, string[]>();

    for (const { ipa, senseId } of rows) {
      said.set(senseId, [...(said.get(senseId) ?? []), ipa]);
    }

    return candidates.map((candidate) =>
      candidate.flags.attested
        ? candidate
        : this.scoreCandidate(candidate, { minimumWordlikeness, model, said }),
    );
  }

  /** How many of the matched affixes have no sense to apply. */
  private skippedAffixes(
    affixes: readonly { morphemeId: string }[],
    profiles: readonly AffixSenseProfile[],
  ): number {
    return affixes.filter(
      ({ morphemeId }) => !profiles.some((p) => p.affixId === morphemeId),
    ).length;
  }

  // 🌎 Public Methods

  /** Composes and screens candidates from the matches, writing nothing; a `ZodError` refuses bad input. */
  async compose(
    input: ComposeFromMatchesInput,
    judge?: MeaningJudge,
  ): Promise<ComposedCandidates> {
    const parsed = composeFromMatchesInputSchema.parse(input);
    const { affixes, language, roots } = parsed;

    if (roots.length === 0 || affixes.length === 0) {
      return this.screenCandidatesService.emptyResult(
        roots.length === 0 ? "no-roots" : "no-affixes",
        0,
      );
    }

    const profiles = await this.profilesOf({
      affixes,
      language,
      minimumProductivity: parsed.minimumProductivity,
    });
    const skipped = this.skippedAffixes(affixes, profiles);
    const ranked = await this.rankedFor({
      affixes,
      maximumDepth: parsed.maximumDepth,
      profiles,
      roots,
    });

    if (ranked.length === 0) {
      return this.screenCandidatesService.emptyResult("no-composable", skipped);
    }

    const candidates = await this.screenMeaning(
      await this.screenCheap(ranked, parsed),
      { limit: parsed.maximumMeaningChecks, neighbors: parsed.neighbors },
      judge,
    );

    return {
      affixesSkipped: skipped,
      candidates,
      counts: this.screenCandidatesService.countStages(
        candidates,
        ranked.length,
      ),
      reason: null,
    };
  }
}
