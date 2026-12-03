import { Injectable } from "@nestjs/common";
import { IsNull } from "typeorm";

import { slugify } from "../database/modules/name-format/database.utilities";

import { GRAMMATICAL_AXES } from "./grammar.constants";
import { GrammaticalCombinationExample } from "./modules/grammatical-combination/grammatical-combination-example.entity";
import { GRAMMATICAL_COMBINATION_SEEDS } from "./modules/grammatical-combination/grammatical-combination.constants";
import { GrammaticalCombination } from "./modules/grammatical-combination/grammatical-combination.entity";

import type { SeedingService } from "../database/database.types";
import type {
  GrammaticalAxisChoice,
  GrammaticalAxisDefinition,
  GrammaticalAxisKey,
  GrammaticalAxisRows,
  GrammaticalCombinationSeed,
} from "./grammar.types";
import type { GrammaticalAxis } from "./modules/grammatical-axis/grammatical-axis.entity";
import type { GrammaticalExample } from "./modules/grammatical-axis/grammatical-example.entity";
import type { EntityManager, Repository } from "typeorm";

/** Seeds the nine axes and the grammar combinations that choose among them. */
@Injectable()
export class GrammarService implements SeedingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads one axis' value for a combination, throwing on a name the axis lacks. */
  private chooseAxisRow(
    axis: GrammaticalAxisKey,
    seed: GrammaticalCombinationSeed,
    axisRows: GrammaticalAxisRows,
  ): GrammaticalAxis | null {
    const name = seed[axis];

    if (name === null) {
      return null;
    }

    const row = axisRows.get(axis)?.get(name);

    if (row === undefined) {
      throw new Error(`The ${axis} axis has no value named ${name}.`);
    }

    return row;
  }

  /** Matches a row by id, or the absence of one. */
  private matchAxisRow(
    row: GrammaticalAxis | null,
  ): ReturnType<typeof IsNull> | { id: string } {
    return row === null ? IsNull() : { id: row.id };
  }

  /** Seeds one axis' values and their examples, writing only what differs. */
  private async seedAxis(
    entityManager: EntityManager,
    definition: GrammaticalAxisDefinition,
  ): Promise<ReadonlyMap<string, GrammaticalAxis>> {
    const repository = entityManager.getRepository(definition.axisEntity);
    const exampleRepository = entityManager.getRepository(
      definition.exampleEntity,
    );
    const existingValues = await repository.find();
    const existingBySlug = new Map(
      existingValues.map((value) => [value.slug, value]),
    );
    const rows = new Map<string, GrammaticalAxis>();

    for (const seed of definition.seeds) {
      const slug = slugify(seed.name);
      const row =
        existingBySlug.get(slug) ??
        repository.create({ name: seed.name, slug });

      if (row.name !== seed.name || row.note !== seed.note) {
        row.name = seed.name;
        row.note = seed.note;
        await repository.save(row);
      }

      await this.seedExamples(exampleRepository, row, seed.examples);
      rows.set(seed.name, row);
    }

    return rows;
  }

  /** Seeds one grammar, matching an existing row on every axis, null included. */
  private async seedCombination(
    entityManager: EntityManager,
    seed: GrammaticalCombinationSeed,
    axisRows: GrammaticalAxisRows,
  ): Promise<void> {
    const repository = entityManager.getRepository(GrammaticalCombination);
    const chosenRows: GrammaticalAxisChoice = {
      aspect: this.chooseAxisRow("aspect", seed, axisRows),
      deixis: this.chooseAxisRow("deixis", seed, axisRows),
      form: this.chooseAxisRow("form", seed, axisRows),
      mood: this.chooseAxisRow("mood", seed, axisRows),
      number: this.chooseAxisRow("number", seed, axisRows),
      person: this.chooseAxisRow("person", seed, axisRows),
      polarity: this.chooseAxisRow("polarity", seed, axisRows),
      tense: this.chooseAxisRow("tense", seed, axisRows),
      voice: this.chooseAxisRow("voice", seed, axisRows),
    };
    const existingRow = await repository.findOneBy({
      aspect: this.matchAxisRow(chosenRows.aspect),
      deixis: this.matchAxisRow(chosenRows.deixis),
      form: this.matchAxisRow(chosenRows.form),
      mood: this.matchAxisRow(chosenRows.mood),
      number: this.matchAxisRow(chosenRows.number),
      person: this.matchAxisRow(chosenRows.person),
      polarity: this.matchAxisRow(chosenRows.polarity),
      tense: this.matchAxisRow(chosenRows.tense),
      voice: this.matchAxisRow(chosenRows.voice),
    });
    const row = existingRow ?? repository.create(chosenRows);

    if (row.note !== seed.note || row.emoji !== seed.emoji) {
      row.note = seed.note;
      row.emoji = seed.emoji;
      await repository.save(row);
    }

    await this.seedExamples(
      entityManager.getRepository(GrammaticalCombinationExample),
      row,
      seed.examples,
    );
  }

  /**
   * Makes a parent's examples start with `texts`, writing only differences;
   * surplus examples stay, since a seed never deletes.
   */
  private async seedExamples(
    repository: Repository<GrammaticalExample>,
    parent: GrammaticalExample["parent"],
    texts: readonly string[],
  ): Promise<void> {
    const existingExamples = await repository.findBy({
      parent: { id: parent.id },
    });
    const existingByRank = new Map(
      existingExamples.map((example) => [example.rank, example]),
    );
    const changedExamples: GrammaticalExample[] = [];

    for (const [textIndex, text] of texts.entries()) {
      const rank = textIndex + 1;
      const example =
        existingByRank.get(rank) ?? repository.create({ parent, rank });

      if (example.text !== text) {
        example.text = text;
        changedExamples.push(example);
      }
    }

    await repository.save(changedExamples);
  }

  // 🌎 Public Methods

  /**
   * Loads every axis value and grammar in the caller's transaction, so one
   * failure rolls back all. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const axisRows = new Map<
      GrammaticalAxisKey,
      ReadonlyMap<string, GrammaticalAxis>
    >();

    for (const definition of GRAMMATICAL_AXES) {
      axisRows.set(
        definition.axis,
        await this.seedAxis(entityManager, definition),
      );
    }

    for (const seed of GRAMMATICAL_COMBINATION_SEEDS) {
      await this.seedCombination(entityManager, seed, axisRows);
    }
  }
}
