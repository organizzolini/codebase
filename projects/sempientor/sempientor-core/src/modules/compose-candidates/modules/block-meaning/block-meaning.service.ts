import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  InferenceMissError,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";
import { EmbedSensesService } from "../../../embed-senses/embed-senses.service";
import { MODEL } from "../../../model/model.constants";
import { AFFIX_PARTS_OF_SPEECH } from "../../compose-candidates.constants";
import { SimilarSensesService } from "../similar-senses/similar-senses.service";

import {
  blockMeaningInputSchema,
  DESCRIPTION_PARTS_SQL,
  JUDGE_INSTRUCTIONS,
  JUDGE_TIER,
  judgmentsSchema,
  MeaningEmbeddingCountError,
  MORPHEME_LABELS,
  NEIGHBOR_SENSES_SQL,
  OWN_ROOT_SLACK,
  ROOT_GLOSS_LIMIT,
} from "./block-meaning.constants";
import { ModelVerdictsService } from "./modules/model-verdicts/model-verdicts.service";

import type { Model } from "../../../model/model.types";
import type {
  AppliedJudgments,
  BlockedCandidate,
  BlockMeaningInput,
  BlockMeaningSummary,
  CandidateDescription,
  Neighbor,
  NeighboredCandidate,
  PartRow,
  Run,
  VerdictToRecord,
} from "./block-meaning.types";
import type { z } from "zod";

/**
 * Assays whether a different word already carries a pending candidate's
 * meaning: it embeds a description built from the candidate's parts, searches
 * the senses with the similarity funnel, and has the model judge the nearest
 * ones. A spent daily quota ends the run with `quotaExhausted` set.
 */
@Injectable()
export class BlockMeaningService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly modelVerdicts: ModelVerdictsService,
    private readonly similarSenses: SimilarSensesService,
    @Inject(MODEL) private readonly model: Model,
    private readonly embedSenses: EmbedSensesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Embeds, searches and judges the described candidates slice by slice, adding to the run. */
  private async assayDescribed(
    described: readonly CandidateDescription[],
    run: Run,
    sizes: {
      embedBatchSize: number;
      judgeBatchSize: number;
      neighbors: number;
    },
  ): Promise<void> {
    for (const slice of this.chunk(described, sizes.embedBatchSize)) {
      const found = await this.findNeighbors(slice, sizes.neighbors);
      const searched = found.filter(
        (candidate) => candidate.neighbors.length > 0,
      );

      run.embedRequests += 1;
      run.unsearched += found.length - searched.length;

      for (const group of this.chunk(searched, sizes.judgeBatchSize)) {
        await this.judgeGroup(group, run);
      }
    }
  }

  /** Embeds one slice of descriptions and finds each one's nearest senses, best first. */
  private async findNeighbors(
    slice: readonly CandidateDescription[],
    count: number,
  ): Promise<NeighboredCandidate[]> {
    const { output } = await this.model.embed(
      slice.map(({ description }) => description),
      { dimensions: EMBEDDING_COLUMN_WIDTH },
    );

    this.embedSenses.assertVectorWidth(output.vectors, EMBEDDING_COLUMN_WIDTH);

    const found: NeighboredCandidate[] = [];

    for (const [index, candidate] of slice.entries()) {
      const point = output.vectors[index];

      if (point === undefined) {
        throw new MeaningEmbeddingCountError(
          slice.length,
          output.vectors.length,
        );
      }

      // Fetches extra, since the candidate's own roots and affix entries may fill the first places.
      const similar = await this.similarSenses.findSimilar({
        count: count + OWN_ROOT_SLACK,
        point,
      });
      const senses = await this.dataSource.query<Neighbor[]>(
        NEIGHBOR_SENSES_SQL,
        [similar.map(({ senseId }) => senseId)],
      );

      found.push({
        ...candidate,
        neighbors: this.withoutRootsAndAffixes(
          senses,
          candidate.rootForms,
          count,
        ),
      });
    }

    return found;
  }

  /** Sends one group to the judge and records the verdicts it gave, adding to the run. */
  private async judgeGroup(
    group: readonly NeighboredCandidate[],
    run: Run,
  ): Promise<void> {
    const reply = await this.reply(group);

    run.judgeRequests += 1;

    if (reply === undefined) {
      run.unjudged += group.length;

      return;
    }

    const applied = this.applyJudgments(group, reply);

    await this.modelVerdicts.recordVerdicts({
      assay: "meaning",
      judgments: applied.judgments,
      model: this.model.generationModel,
      modelVersion: this.model.generationVersion,
    });
    run.blocked.push(...applied.blocked);
    run.judged += applied.judgments.length;
    run.unjudged += applied.unjudged;
  }

  /** The text on one line with no angle brackets, so it cannot open or close a tag. */
  private plain(text: string): string {
    return text.replaceAll(/[\r\n]+/gu, " ").replaceAll(/[<>]/gu, "");
  }

  /** The judge's structured reply to a group, or nothing when it fits no schema; other errors surface. */
  private async reply(
    group: readonly NeighboredCandidate[],
  ): Promise<undefined | z.output<typeof judgmentsSchema>> {
    try {
      const { output } = await this.model.generateStructured(
        JUDGE_TIER,
        judgmentsSchema,
        this.judgmentPrompt(
          group.map((candidate) => this.judgedInput(candidate)),
        ),
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw error;
    }
  }

  // 🌎 Public Methods

  /** Fails the candidates the judge named senses for and passes the rest it answered; omitted or garbled ones are left out. */
  applyJudgments(
    group: readonly NeighboredCandidate[],
    output: z.output<typeof judgmentsSchema>,
  ): AppliedJudgments {
    const judged = this.interpretJudgments(
      output,
      group.map(({ neighbors }) => neighbors),
    );
    const blocked: BlockedCandidate[] = [];
    const judgments: VerdictToRecord[] = [];

    for (const [index, candidate] of group.entries()) {
      const senseIds = judged[index];

      if (senseIds !== undefined) {
        judgments.push({
          candidateId: candidate.candidateId,
          input: `${JUDGE_INSTRUCTIONS}\n\n${this.judgedInput(candidate)}`,
          verdict: senseIds.length > 0 ? "failed" : "passed",
        });

        if (senseIds.length > 0) {
          blocked.push({
            candidateId: candidate.candidateId,
            form: candidate.form,
            senseIds,
          });
        }
      }
    }

    return { blocked, judgments, unjudged: group.length - judgments.length };
  }

  /** Judges pending candidates in fixed-size groups, recording each group's verdicts before the next request. */
  async blockMeaning(input: BlockMeaningInput): Promise<BlockMeaningSummary> {
    const {
      embedBatchSize,
      judgeBatchSize,
      limit,
      neighbors,
      offset,
      surveyId,
      through,
    } = blockMeaningInputSchema.parse(input);
    const pending = await this.modelVerdicts.pendingCandidates({
      assay: "meaning",
      limit,
      model: this.model.generationModel,
      modelVersion: this.model.generationVersion,
      offset,
      surveyId,
      through,
    });
    const described = await this.describeCandidates(pending);
    const run: Run = {
      blocked: [],
      embedRequests: 0,
      judged: 0,
      judgeRequests: 0,
      quotaExhausted: false,
      unjudged: 0,
      unsearched: 0,
    };

    try {
      await this.assayDescribed(described, run, {
        embedBatchSize,
        judgeBatchSize,
        neighbors,
      });
    } catch (error) {
      // A spent quota ends the run; the groups already recorded stay recorded.
      if (!(error instanceof DailyQuotaExhaustedError)) {
        throw error;
      }

      run.quotaExhausted = true;
    }

    return {
      blocked: run.blocked,
      embedRequests: run.embedRequests,
      failed: run.blocked.length,
      judgeRequests: run.judgeRequests,
      lastPlace: pending.at(-1)?.place ?? null,
      model: this.model.generationModel,
      passed: run.judged - run.blocked.length,
      pending: pending.length,
      quotaExhausted: run.quotaExhausted,
      unjudged: run.unjudged,
      unsearched: run.unsearched,
      version: this.model.generationVersion,
    };
  }

  /** Splits a list into slices of at most `size`, in order. */
  chunk<Item>(items: readonly Item[], size: number): Item[][] {
    return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
      items.slice(index * size, (index + 1) * size),
    );
  }

  /** The pending candidates' descriptions, built from their parts as documented, in the order given. */
  async describeCandidates(
    candidates: readonly { form: string; id: string }[],
  ): Promise<CandidateDescription[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      candidates.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return this.groupDescriptions(candidates, rows);
  }

  /** A candidate's parts in word order, each an affix with its definition or a root with its glosses. */
  describeParts(parts: readonly PartRow[]): string {
    return parts
      .map((part) => {
        const label = MORPHEME_LABELS[part.kind](part.form);
        const meaning = [part.definition ?? "", ...part.glosses]
          .filter((text) => text !== "")
          .join("; ");

        return meaning === "" ? label : `${label} (${meaning})`;
      })
      .join(" + ");
  }

  /** Each candidate's description and root forms from its parts, in the order of `candidates`. */
  groupDescriptions(
    candidates: readonly { form: string; id: string }[],
    rows: readonly PartRow[],
  ): CandidateDescription[] {
    return candidates.map(({ form, id }) => {
      const parts = rows.filter((row) => row.candidateId === id);

      return {
        candidateId: id,
        description: this.describeParts(parts),
        form,
        rootForms: parts
          .filter(({ kind }) => kind === "root")
          .map((part) => part.form),
      };
    });
  }

  /** The reply as the sense ids each candidate's judgment names, by position; one missing, repeated or naming no listed sense gives nothing. */
  interpretJudgments(
    output: z.output<typeof judgmentsSchema>,
    neighborLists: readonly (readonly Neighbor[])[],
  ): (string[] | undefined)[] {
    const judged = Array.from(
      { length: neighborLists.length },
      (): string[] | undefined => undefined,
    );

    for (const entry of output.judgments) {
      const { candidate, carriedBy } = entry;
      const listed = neighborLists[candidate - 1];

      if (
        listed !== undefined &&
        judged[candidate - 1] === undefined &&
        carriedBy.every((number) => number >= 1 && number <= listed.length)
      ) {
        const carried = new Set(carriedBy);

        judged[candidate - 1] = listed
          .filter((_, index) => carried.has(index + 1))
          .map(({ senseId }) => senseId);
      }
    }

    return judged;
  }

  /** What the judge is shown of a candidate, and with the instructions what is hashed as its input. */
  judgedInput(candidate: NeighboredCandidate): string {
    const senses = candidate.neighbors.map(
      ({ gloss, lemma, partOfSpeech }, index) =>
        `${index + 1}. ${this.plain(lemma)} (${this.plain(partOfSpeech)}): ${this.plain(gloss)}`,
    );

    return [
      this.plain(candidate.form),
      `Meaning: ${this.plain(candidate.description)}`,
      "Similar senses:",
      ...senses,
    ].join("\n");
  }

  /** The request for one group: the instructions, then each candidate in its own numbered tag. */
  judgmentPrompt(inputs: readonly string[]): string {
    return [
      JUDGE_INSTRUCTIONS,
      ...inputs.map(
        (input, index) =>
          `<candidate n="${index + 1}">\n${input}\n</candidate>`,
      ),
    ].join("\n\n");
  }

  /** The first `count` neighbor senses that are of neither a word spelled as one of the roots nor an affix entry. */
  withoutRootsAndAffixes(
    neighbors: readonly Neighbor[],
    rootForms: readonly string[],
    count: number,
  ): Neighbor[] {
    const roots = new Set(rootForms);

    return neighbors
      .filter(
        ({ lemma, partOfSpeech }) =>
          !roots.has(lemma.toLowerCase()) &&
          !AFFIX_PARTS_OF_SPEECH.includes(partOfSpeech),
      )
      .slice(0, count);
  }
}
