import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { AffirmationValidation } from "./modules/affirmation-validation/affirmation-validation.entity";
import { Affirmation } from "./modules/affirmation/affirmation.entity";
import { GenerationRun } from "./modules/generation-run/generation-run.entity";
import { LanguageModelCall } from "./modules/language-model-call/language-model-call.entity";
import { Model } from "./modules/model/model.entity";
import { RunDocument } from "./modules/run-document/run-document.entity";
import { RunSource } from "./modules/run-source/run-source.entity";

import type {
  AddAffirmationInput,
  AddCallInput,
  AddDocumentInput,
  AddSourceInput,
  AddValidationInput,
  CreateRunInput,
  GenerationRunStatus,
} from "./generation.types";

/**
 * What the pipeline stores about a run, one small write at a time. Each write
 * commits on its own, so a run that fails halfway keeps everything it stored
 * before. Inputs are plain objects and every `add` returns the new row's id, so
 * no entity leaves this service.
 */
@Injectable()
export class GenerationService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Moves a running run to `status`; a run that already finished stays as it is. */
  private async finishRun(
    runId: string,
    status: Extract<GenerationRunStatus, "failed" | "succeeded">,
    failureMessage: null | string,
  ): Promise<void> {
    const result = await this.dataSource
      .getRepository(GenerationRun)
      .update(
        { id: runId, status: "running" },
        { failureMessage, finishedAt: () => "now()", status },
      );

    if (result.affected !== 1) {
      throw new Error(`The run ${runId} is not a running run.`);
    }
  }

  /** The id of the `models` row named `name`, added when it is new. */
  private async modelId(name: string): Promise<string> {
    const repository = this.dataSource.getRepository(Model);

    await repository
      .createQueryBuilder()
      .insert()
      .values({ name })
      .orIgnore()
      .execute();

    const model = await repository.findOneByOrFail({ name });

    return model.id;
  }

  // 🌎 Public Methods

  /** Stores one affirmation of a run; it is kept or rejected by the validations added to it. */
  public async addAffirmation(
    runId: string,
    input: AddAffirmationInput,
  ): Promise<string> {
    const row = await this.dataSource.getRepository(Affirmation).save({
      grammaticalCombination: { id: input.grammaticalCombinationId },
      position: input.position,
      run: { id: runId },
      text: input.text,
    });

    return row.id;
  }

  /** Stores one model call of a run, adding its model to `models` the first time it is named. */
  public async addCall(runId: string, input: AddCallInput): Promise<string> {
    const row = await this.dataSource.getRepository(LanguageModelCall).save({
      inputTokens: input.inputTokens,
      model: { id: await this.modelId(input.model) },
      outputTokens: input.outputTokens,
      run: { id: runId },
      stage: input.stage,
      temperature: input.temperature,
      tier: input.tier,
      totalTokens: input.totalTokens,
    });

    return row.id;
  }

  /** Stores a document of a run; a run holds one of each kind. */
  public async addDocument(
    runId: string,
    input: AddDocumentInput,
  ): Promise<string> {
    const row = await this.dataSource.getRepository(RunDocument).save({
      kind: input.kind,
      run: { id: runId },
      text: input.text,
    });

    return row.id;
  }

  /** Stores a page the run researched, at its position in the run. */
  public async addSource(
    runId: string,
    input: AddSourceInput,
  ): Promise<string> {
    const row = await this.dataSource.getRepository(RunSource).save({
      extractor: input.extractor,
      position: input.position,
      run: { id: runId },
      text: input.text,
      title: input.title,
      url: input.url,
    });

    return row.id;
  }

  /** Stores a validator's verdict on an affirmation. */
  public async addValidation(
    affirmationId: string,
    input: AddValidationInput,
  ): Promise<string> {
    const row = await this.dataSource
      .getRepository(AffirmationValidation)
      .save({
        affirmation: { id: affirmationId },
        attempt: input.attempt,
        criterion: input.criterion,
        reason: input.reason ?? null,
        valid: input.valid,
      });

    return row.id;
  }

  /** Marks a running run as succeeded. Throws when the run is not running. */
  public async completeRun(runId: string): Promise<void> {
    await this.finishRun(runId, "succeeded", null);
  }

  /** Starts a run for a subject. A re-run is a new run; nothing is overwritten. */
  public async createRun(input: CreateRunInput): Promise<string> {
    const row = await this.dataSource.getRepository(GenerationRun).save({
      kind: input.kind,
      subject: { id: input.subjectId },
    });

    return row.id;
  }

  /** Marks a running run as failed and keeps why. Throws when the run is not running. */
  public async failRun(runId: string, failureMessage: string): Promise<void> {
    await this.finishRun(runId, "failed", failureMessage);
  }
}
