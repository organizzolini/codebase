import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  InferenceMissError,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../../../../../model/model.constants";
import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../assay-candidates/modules/block-meaning/block-meaning.constants";
import {
  chunk,
  groupDescriptions,
} from "../assay-candidates/modules/block-meaning/block-meaning.utilities";
import { CoinageConflictError } from "../record-coinages/record-coinages.constants";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import {
  AWAITING_SQL,
  DecisionChangedError,
  DEFINE_TIER,
  defineCoinagesInputSchema,
  definitionsSchema,
  FAILURE_REASONS,
  SET_DECISION_DEFINITION_SQL,
} from "./define-coinages.constants";
import {
  checkDefinition,
  definitionPrompt,
  interpretReply,
} from "./define-coinages.utilities";

import type { Model } from "../../../../../model/model.types";
import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";
import type {
  AwaitingCandidate,
  DefineCoinagesInput,
  DefineCoinagesSummary,
  DefineRun,
  Described,
} from "./define-coinages.types";
import type { z } from "zod";

/**
 * Writes a definition for each approved candidate that lacks one, from how it
 * is composed, and records the coinage and the decision's definition in one
 * transaction. A person's definition is never touched; a spent quota ends the run.
 */
@Injectable()
export class DefineCoinagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly coinages: RecordCoinagesService,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sends one group to the writer and records what its reply holds, adding to the run. */
  private async defineGroup(
    group: readonly Described[],
    run: DefineRun,
  ): Promise<void> {
    const reply = await this.reply(group);

    run.requests += 1;

    const named =
      reply === undefined ? undefined : interpretReply(reply, group.length);

    for (const [index, candidate] of group.entries()) {
      const reason =
        named === undefined
          ? FAILURE_REASONS.badReply
          : await this.recordOne(candidate, named[index]);

      if (reason === undefined) {
        run.written += 1;
      } else {
        run.failed.push({
          candidateId: candidate.id,
          form: candidate.form,
          reason,
        });
      }
    }
  }

  /** Describes each candidate from its parts, in the order given. */
  private async describe(
    candidates: readonly AwaitingCandidate[],
  ): Promise<Described[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      candidates.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return groupDescriptions(candidates, rows).map(
      ({ candidateId, description, form }) => ({
        description,
        form,
        id: candidateId,
      }),
    );
  }

  /** Records one candidate's coinage and decision definition together; the reason it was not, or undefined. */
  private async recordOne(
    candidate: Described,
    text: string | undefined,
  ): Promise<string | undefined> {
    if (text === undefined) return FAILURE_REASONS.missing;

    const checked = checkDefinition(text);

    if ("reason" in checked) return checked.reason;

    try {
      await this.dataSource.transaction(async (manager) => {
        await this.coinages.recordCoinage(
          { candidateId: candidate.id, definition: checked.definition },
          manager,
        );

        const updated = await manager.query<unknown[]>(
          SET_DECISION_DEFINITION_SQL,
          [candidate.id, checked.definition],
        );

        // Rolls the coinage back: a person's definition got there first.
        if (updated.length === 0) throw new DecisionChangedError(candidate.id);
      });
    } catch (error) {
      if (error instanceof DecisionChangedError) return FAILURE_REASONS.changed;

      if (error instanceof CoinageConflictError)
        return FAILURE_REASONS.conflict;

      throw error;
    }

    return undefined;
  }

  /** The writer's structured reply to a group, or nothing when it fits no schema; other errors surface. */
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

  /** Writes definitions for approved candidates in fixed-size groups, recording each group before the next request. */
  async defineCoinages(
    input: DefineCoinagesInput,
  ): Promise<DefineCoinagesSummary> {
    const { batchSize, limit, surveyId } =
      defineCoinagesInputSchema.parse(input);
    const awaiting = await this.dataSource.query<AwaitingCandidate[]>(
      AWAITING_SQL,
      [surveyId ?? null, limit],
    );
    const described = await this.describe(awaiting);
    const run: DefineRun = {
      failed: [],
      quotaExhausted: false,
      requests: 0,
      written: 0,
    };

    try {
      for (const group of chunk(described, batchSize)) {
        await this.defineGroup(group, run);
      }
    } catch (error) {
      // A spent quota ends the run; the groups already recorded stay recorded.
      if (!(error instanceof DailyQuotaExhaustedError)) throw error;

      run.quotaExhausted = true;
    }

    return {
      failed: run.failed,
      model: this.model.generationModel,
      quotaExhausted: run.quotaExhausted,
      requests: run.requests,
      taken: awaiting.length,
      unattempted: awaiting.length - run.written - run.failed.length,
      version: this.model.generationVersion,
      written: run.written,
    };
  }
}
