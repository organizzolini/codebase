import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { SubjectService } from "../../../subject/subject.service";

import { Affirmation } from "./modules/affirmation/affirmation.entities";

import type { SubjectReference } from "../../../subject/modules/subject/subject-type.types";
import type { Subject } from "../../../subject/modules/subject/subject.entities";
import type { AddAffirmationsInput } from "./generation.types";

/**
 * Stores the affirmations that passed validation. Everything else about a run
 * lives in its LangGraph checkpoints, found by the run's thread id.
 */
@Injectable()
export class GenerationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly subjectService: SubjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws unless the table the subject's type names holds the subject. */
  private async assertSubjectExists({
    subjectId,
    subjectType,
  }: SubjectReference): Promise<void> {
    const exists = await this.dataSource
      .getRepository<Subject>(this.subjectService.subjectEntityOf(subjectType))
      .existsBy({ id: subjectId });

    if (!exists) {
      throw new Error(`There is no ${subjectType} with the id ${subjectId}.`);
    }
  }

  // 🌎 Public Methods

  /** Stores a grammar's passing affirmations for an existing subject and run, ranked from 1, in one statement; returns the new row ids. */
  public async addAffirmations(
    subject: SubjectReference,
    threadId: string,
    input: AddAffirmationsInput,
  ): Promise<string[]> {
    await this.assertSubjectExists(subject);

    const rows = await this.dataSource.getRepository(Affirmation).save(
      input.texts.map((text, index) => ({
        grammar: { id: input.grammarId },
        rank: index + 1,
        subjectId: subject.subjectId,
        subjectType: subject.subjectType,
        text,
        threadId,
      })),
    );

    return rows.map(({ id }) => id);
  }

  /** The texts a run stored for a grammar, in rank order. */
  public async findTexts(
    threadId: string,
    grammarId: string,
  ): Promise<string[]> {
    const rows = await this.dataSource.getRepository(Affirmation).find({
      order: { rank: "ASC" },
      where: {
        grammar: { id: grammarId },
        threadId,
      },
    });

    return rows.map(({ text }) => text);
  }

  /** Replaces one affirmation's text, keeping its id, rank, grammar and thread; throws when no row has the id. */
  public async updateText(affirmationId: string, text: string): Promise<void> {
    const { affected } = await this.dataSource
      .getRepository(Affirmation)
      .update(affirmationId, { text });

    if (!affected) {
      throw new Error(`There is no affirmation with the id ${affirmationId}.`);
    }
  }
}
