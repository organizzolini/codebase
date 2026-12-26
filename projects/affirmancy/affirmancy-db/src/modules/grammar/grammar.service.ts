import { Injectable } from "@nestjs/common";
import { IsNull } from "typeorm";

import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../subject/subject.service";

import { GRAMMAR_NAME_ORDER, GRAMMATICAL_AXES } from "./grammar.constants";
import { GrammarExample } from "./modules/grammar/grammar-example.entities";
import { GRAMMAR_SEEDS } from "./modules/grammar/grammar.constants";
import { Grammar } from "./modules/grammar/grammar.entities";

import type { SeedingService } from "../database/database.types";
import type {
  GrammarSeed,
  GrammarValueNames,
  GrammaticalAxisChoice,
  GrammaticalAxisDefinition,
  GrammaticalAxisKey,
  GrammaticalAxisRows,
} from "./grammar.types";
import type { GrammaticalAxis } from "./modules/grammatical-axis/grammatical-axis.entities";
import type { GrammaticalExample } from "./modules/grammatical-axis/grammatical-example.entities";
import type { PostgresqlUpdatableEntity } from "@codebase/persistence";
import type { EntityManager, Repository } from "typeorm";

/** Seeds the nine axes and the grammars that choose among them. */
@Injectable()
export class GrammarService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly databaseSeedingService: DatabaseSeedingService,
    private readonly subjectService: SubjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads one axis' value for a grammar, throwing on a name the axis lacks. */
  private chooseAxisRow(
    axis: GrammaticalAxisKey,
    seed: GrammarSeed,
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

  /**
   * Builds a grammar's Title Case name from its axis value names; a Finite form
   * is left out when a mood is chosen.
   */
  private describeGrammarName(values: GrammarValueNames): string {
    return GRAMMAR_NAME_ORDER.flatMap((axis) => {
      const valueName = values[axis];

      if (valueName === null) {
        return [];
      }

      if (axis === "form" && valueName === "Finite" && values.mood !== null) {
        return [];
      }

      return [axis === "person" ? `${valueName} Person` : valueName];
    }).join(" ");
  }

  /** Matches a row by id, or the absence of one. */
  private matchAxisRow(
    row: GrammaticalAxis | null,
  ): ReturnType<typeof IsNull> | { id: string } {
    return row === null ? IsNull() : { id: row.id };
  }

  /** Seeds the nine axes, each with its values and examples; returns each axis' values by name. */
  private async seedAxes(
    entityManager: EntityManager,
  ): Promise<GrammaticalAxisRows> {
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

    return axisRows;
  }

  /** Seeds one axis' values and their examples, writing only what differs. */
  private async seedAxis(
    entityManager: EntityManager,
    definition: GrammaticalAxisDefinition,
  ): Promise<ReadonlyMap<string, GrammaticalAxis>> {
    this.subjectService.assertDistinct(
      definition.axisEntity.name,
      definition.seeds,
    );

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
      const slug = this.databaseSeedingService.slugify(seed.name);
      const row =
        existingBySlug.get(slug) ??
        repository.create({ name: seed.name, slug });

      const values = { name: seed.name, note: seed.note };

      if (this.subjectService.differsFrom(row, values)) {
        Object.assign(row, values);
        await repository.save(row);
      }

      await this.seedExamples(exampleRepository, row, seed.examples);
      rows.set(seed.name, row);
    }

    return rows;
  }

  /**
   * Makes a parent's examples start with `texts`, writing only differences;
   * surplus examples stay, since a seed never deletes.
   */
  private async seedExamples(
    repository: Repository<GrammaticalExample>,
    parent: Pick<PostgresqlUpdatableEntity, "id">,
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

  /** Seeds one grammar, matching an existing row on every axis, null included. */
  private async seedGrammar(
    entityManager: EntityManager,
    seed: GrammarSeed,
    links: { readonly axisRows: GrammaticalAxisRows },
  ): Promise<Grammar> {
    const { axisRows } = links;
    const repository = entityManager.getRepository(Grammar);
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
    const name = this.describeGrammarName(seed);
    const slug = this.databaseSeedingService.slugify(name);

    const values = { emoji: seed.emoji, name, note: seed.note, slug };

    if (this.subjectService.differsFrom(row, values)) {
      Object.assign(row, values);
      await repository.save(row);
    }

    await this.seedExamples(
      entityManager.getRepository(GrammarExample),
      row,
      seed.examples,
    );

    return row;
  }

  /** Seeds the grammars that choose among the axes' values; returns them by name. */
  private async seedGrammars(
    entityManager: EntityManager,
    links: { readonly axisRows: GrammaticalAxisRows },
  ): Promise<ReadonlyMap<string, Grammar>> {
    this.subjectService.assertDistinct(
      Grammar.name,
      GRAMMAR_SEEDS.map((seed) => {
        const name = this.describeGrammarName(seed);

        return { name, slug: this.databaseSeedingService.slugify(name) };
      }),
    );

    const rows = new Map<string, Grammar>();

    for (const seed of GRAMMAR_SEEDS) {
      const row = await this.seedGrammar(entityManager, seed, links);

      rows.set(row.name, row);
    }

    return rows;
  }

  // 🌎 Public Methods

  /**
   * Loads every axis value and grammar in the caller's transaction, so one
   * failure rolls back all. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const axisRows = await this.seedAxes(entityManager);

    await this.seedGrammars(entityManager, { axisRows });
  }
}
