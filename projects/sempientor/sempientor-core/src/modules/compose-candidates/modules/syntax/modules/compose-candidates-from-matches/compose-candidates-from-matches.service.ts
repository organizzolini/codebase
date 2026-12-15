import { Inject, Injectable } from "@nestjs/common";

import { affixKinds, DataSource } from "@codebase/sempientor-db";

import { ScoreWordlikenessService } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.service";
import { scoreSyllables } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.utilities";
import { EMBEDDING_COLUMN_WIDTH } from "../../../../../embed-senses/embed-senses.constants";
import { EmbedSensesService } from "../../../../../embed-senses/embed-senses.service";
import { EMBED_BATCH_SIZE, MODEL } from "../../../../../model/model.constants";
import {
  AFFIX_PARTS_OF_SPEECH,
  SENSES_SQL,
} from "../../../../compose-candidates.constants";
import {
  MeaningEmbeddingCountError,
  NEIGHBOR_SENSES_SQL,
} from "../../../block-meaning/block-meaning.constants";
import { BlockMeaningService } from "../../../block-meaning/block-meaning.service";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import {
  ATTESTED_SQL,
  composeFromMatchesInputSchema,
  CORPUS_ATTESTED_SQL,
  DEFINITIONS_SQL,
  FLOOR_TOLERANCE,
  MeaningJudgeCountError,
  NEIGHBOR_SLACK,
  PRONUNCIATIONS_SQL,
} from "./compose-candidates-from-matches.constants";
import { CompositionStepsService } from "./modules/composition-steps/composition-steps.service";

import type { WordlikenessModel } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.types";
import type { Model } from "../../../../../model/model.types";
import type {
  AffixSenseProfile,
  Derivation,
} from "../../../../compose-candidates.types";
import type { Neighbor } from "../../../block-meaning/block-meaning.types";
import type { SimilarSense } from "../../../similar-senses/similar-senses.types";
import type {
  MatchedAffix,
  MatchedRoot,
} from "../match-morphemes/match-morphemes.types";
import type {
  CandidateMeaning,
  CheckedComposeFromMatchesInput,
  ComposedCandidate,
  ComposedCandidates,
  ComposeFromMatchesInput,
  MeaningJudge,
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
    private readonly compositionSteps: CompositionStepsService,
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
    private readonly scoreWordlikeness: ScoreWordlikenessService,
    private readonly similarSenses: SimilarSensesService,
    private readonly embedSenses: EmbedSensesService,
    private readonly blockMeaning: BlockMeaningService,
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

  /** The embedding of each candidate's description, in order. */
  private async embedDescriptions(
    slice: readonly RawCandidate[],
  ): Promise<number[][]> {
    const { output } = await this.model.embed(
      slice.map((candidate) =>
        this.blockMeaning.describeParts(
          this.compositionSteps.partRows(candidate),
        ),
      ),
      { dimensions: EMBEDDING_COLUMN_WIDTH },
    );

    this.embedSenses.assertVectorWidth(output.vectors, EMBEDDING_COLUMN_WIDTH);

    return output.vectors;
  }

  /** The meaning of one candidate: its description and the neighbors among the `similar` senses of other words. */
  private async meaningOf(
    candidate: RawCandidate,
    similar: readonly SimilarSense[],
    neighbors: number,
  ): Promise<CandidateMeaning & { form: string }> {
    const senses = await this.dataSource.query<Neighbor[]>(
      NEIGHBOR_SENSES_SQL,
      [similar.map(({ senseId }) => senseId)],
    );
    const found = this.compositionSteps.selectNeighbors({
      count: neighbors,
      rootForms: candidate.parts
        .filter(({ kind }) => kind === "root")
        .map(({ form }) => form),
      senses,
      similar,
    });

    return {
      description: this.blockMeaning.describeParts(
        this.compositionSteps.partRows(candidate),
      ),
      form: candidate.form,
      nearestSimilarity: found[0]?.similarity ?? null,
      neighbors: found,
    };
  }

  /** Embeds the descriptions and finds each one's nearest senses of other words. */
  private async neighborsOf(
    candidates: readonly RawCandidate[],
    neighbors: number,
  ): Promise<(CandidateMeaning & { form: string })[]> {
    const meanings: (CandidateMeaning & { form: string })[] = [];

    for (const slice of this.blockMeaning.chunk(candidates, EMBED_BATCH_SIZE)) {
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

        meanings.push(await this.meaningOf(candidate, similar, neighbors));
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
        ...(await this.dataSource.query<AffixSenseProfile[]>(SENSES_SQL, [
          request.language,
          form,
          AFFIX_PARTS_OF_SPEECH,
          affixKinds,
        ])),
      );
    }

    return profiles
      .filter(
        ({ affixId, selects, weight }) =>
          wanted.has(affixId) &&
          selects.length > 0 &&
          weight >= request.minimumProductivity,
      )
      .toSorted((a, b) => this.compositionSteps.compareProfiles(a, b));
  }

  /** The derivations ranked, best first, with the definitions of the senses applied. */
  private async rankedFor(request: {
    affixes: readonly MatchedAffix[];
    derivations: readonly Derivation[];
    profiles: readonly AffixSenseProfile[];
    roots: readonly MatchedRoot[];
  }): Promise<RawCandidate[]> {
    return this.compositionSteps.rankCandidates({
      ...request,
      definitions: await this.definitionsOf(request.profiles),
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
    const sound = this.compositionSteps.transcribe(
      candidate.parts,
      request.said,
    );

    if (sound === undefined) {
      return {
        ...candidate,
        reasons: [...candidate.reasons, "no-pronunciation"],
      };
    }

    const { score, unseen } = scoreSyllables(request.model, sound.syllables);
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

  /** The best `maximumCandidates` ranked ones, screened for form then sound; meaning is screened after. */
  private async screenSurvivors(
    ranked: readonly RawCandidate[],
    request: CheckedComposeFromMatchesInput,
  ): Promise<ComposedCandidate[]> {
    const formed = await this.screenForm(
      ranked.slice(0, request.maximumCandidates),
      request.language,
      request.minimumOccurrences,
    );

    return this.screenSound(formed, request.minimumWordlikeness);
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
      return this.compositionSteps.emptyResult(
        roots.length === 0 ? "no-roots" : "no-affixes",
        0,
      );
    }

    const profiles = await this.profilesOf({
      affixes,
      language,
      minimumProductivity: parsed.minimumProductivity,
    });
    const skipped = this.compositionSteps.skippedAffixes(affixes, profiles);
    const derivations = this.compositionSteps.composeDerivations({
      maximumDepth: parsed.maximumDepth,
      profiles,
      roots,
    });

    if (derivations.length === 0) {
      return this.compositionSteps.emptyResult("no-composable", skipped);
    }

    const ranked = await this.rankedFor({
      affixes,
      derivations,
      profiles,
      roots,
    });
    const candidates = await this.screenMeaning(
      await this.screenSurvivors(ranked, parsed),
      { limit: parsed.maximumMeaningChecks, neighbors: parsed.neighbors },
      judge,
    );

    return {
      affixesSkipped: skipped,
      candidates,
      counts: this.compositionSteps.countStages(candidates, ranked.length),
      reason: null,
    };
  }
}
