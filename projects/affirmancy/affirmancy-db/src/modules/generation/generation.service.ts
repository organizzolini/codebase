import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { Affirmation } from "./modules/affirmation/affirmation.entity";

import type { AddAffirmationsInput } from "./generation.types";

/**
 * Stores the affirmations that passed validation. Everything else about a run
 * lives in its LangGraph checkpoints, found by the run's thread id.
 */
@Injectable()
export class GenerationService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Stores a combination's passing affirmations for a subject and a run, at
   * positions from 1, in one statement. Returns the new row ids in order.
   */
  public async addAffirmations(
    subjectId: string,
    threadId: string,
    input: AddAffirmationsInput,
  ): Promise<string[]> {
    const rows = await this.dataSource.getRepository(Affirmation).save(
      input.texts.map((text, index) => ({
        grammaticalCombination: { id: input.grammaticalCombinationId },
        position: index + 1,
        subject: { id: subjectId },
        text,
        threadId,
      })),
    );

    return rows.map(({ id }) => id);
  }

  /** The texts a run stored for a combination, in position order. */
  public async findTexts(
    threadId: string,
    grammaticalCombinationId: string,
  ): Promise<string[]> {
    const rows = await this.dataSource.getRepository(Affirmation).find({
      order: { position: "ASC" },
      where: {
        grammaticalCombination: { id: grammaticalCombinationId },
        threadId,
      },
    });

    return rows.map(({ text }) => text);
  }
}
