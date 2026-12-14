import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { GraphRunsService } from "../../../../../graph-runs/graph-runs.service";
import { MODEL } from "../../../../../model/model.constants";
import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../assay-candidates/modules/block-meaning/block-meaning.constants";
import {
  chunk,
  groupDescriptions,
} from "../assay-candidates/modules/block-meaning/block-meaning.utilities";

import {
  AWAITING_SQL,
  DEFINE_TIER,
  defineCoinagesInputSchema,
  definitionsSchema,
  FAILURE_REASONS,
  SET_DEFINITION_SQL,
} from "./define-coinages.constants";
import {
  checkDefinition,
  definitionPrompt,
  interpretReply,
} from "./define-coinages.utilities";

import type {
  BatchResult,
  BatchState,
} from "../../../../../graph-runs/graph-runs.types";
import type { Model } from "../../../../../model/model.types";
import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";
import type {
  AwaitingCandidate,
  DefineCoinagesInput,
  DefineCoinagesSummary,
  DefineContext,
  DefineTally,
  Described,
} from "./define-coinages.types";
import type { z } from "zod";

/**
 * Writes a definition for each approved reading that lacks one, from how it is
 * composed, as one resumable graph run. Each batch of readings is one model
 * request and its definitions are recorded before the next batch, so a spent
 * quota ends the run and a rerun resumes with the readings still undefined. A
 * definition a person wrote is never touched.
 */
@Injectable()
export class DefineCoinagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes the next batch of readings' definitions, or ends the run when none is left. */
  private async defineBatch(
    state: BatchState,
    { batchSize, surveyId, tally }: DefineContext,
  ): Promise<"done" | BatchResult<BatchState>> {
    const readings = await this.dataSource.query<AwaitingCandidate[]>(
      AWAITING_SQL,
      [
        surveyId ?? null,
        state.cursor,
        Math.min(batchSize, state.budget ?? Number.POSITIVE_INFINITY),
      ],
    );
    const last = readings.at(-1);

    if (last === undefined) {
      return "done";
    }

    const described = await this.describe(readings);

    for (const group of chunk(described, batchSize)) {
      await this.defineGroup(group, tally);
    }

    return { cursor: last.id, processed: state.processed + readings.length };
  }

  /** Sends one group to the writer and records what its reply holds, adding to the tally. */
  private async defineGroup(
    group: readonly Described[],
    tally: DefineTally,
  ): Promise<void> {
    const reply = await this.reply(group);

    tally.requests += 1;

    const named =
      reply === undefined ? undefined : interpretReply(reply, group.length);

    for (const [index, reading] of group.entries()) {
      const reason =
        named === undefined
          ? FAILURE_REASONS.badReply
          : await this.recordOne(reading, named[index]);

      if (reason === undefined) {
        tally.written += 1;
      } else {
        tally.failed.push({
          candidateId: reading.id,
          form: reading.form,
          reason,
        });
      }
    }
  }

  /** Describes each reading from its parts, in the order given. */
  private async describe(
    readings: readonly AwaitingCandidate[],
  ): Promise<Described[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      readings.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return groupDescriptions(readings, rows).map(
      ({ candidateId, description, form }) => ({
        description,
        form,
        id: candidateId,
      }),
    );
  }

  /** Records one reading's definition; the reason it was not, or undefined. */
  private async recordOne(
    reading: Described,
    text: string | undefined,
  ): Promise<string | undefined> {
    if (text === undefined) return FAILURE_REASONS.missing;

    const checked = checkDefinition(text);

    if ("reason" in checked) return checked.reason;

    const written = await this.dataSource.query<{ id: string }[]>(
      SET_DEFINITION_SQL,
      [reading.id, checked.definition],
    );

    // A person's decision or definition got there first.
    return written.length === 0 ? FAILURE_REASONS.changed : undefined;
  }

  /** The writer's structured reply to a group, or nothing when it fits no schema; other errors surface, a spent quota included. */
  private async reply(
    group: readonly Described[],
  ): Promise<undefined | z.output<typeof definitionsSchema>> {
    try {
      const { output } = await this.model.generateStructured(
        DEFINE_TIER,
        definitionsSchema,
        definitionPrompt(group),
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

  /** Writes definitions for approved readings from where the last run of the same arguments stopped; a quota or budget stop is no error. */
  async defineCoinages(
    input: DefineCoinagesInput,
  ): Promise<DefineCoinagesSummary> {
    const { batchSize, limit, surveyId } =
      defineCoinagesInputSchema.parse(input);
    const tally: DefineTally = { failed: [], requests: 0, written: 0 };
    const graph = await this.graphRuns.batchLoop<BatchState>({
      nextBatch: async (state) =>
        this.defineBatch(state, { batchSize, surveyId, tally }),
    });
    const outcome = await this.graphRuns.run(
      graph,
      {
        arguments: surveyId === undefined ? {} : { surveyId },
        command: "review-define",
      },
      { budget: limit, initial: { cursor: null, processed: 0 } },
    );

    return {
      failed: tally.failed,
      finished: outcome.finished,
      model: this.model.generationModel,
      quotaExhausted: outcome.stoppedBy === "quota",
      requests: tally.requests,
      resumed: outcome.resumed,
      version: this.model.generationVersion,
      written: tally.written,
    };
  }
}
