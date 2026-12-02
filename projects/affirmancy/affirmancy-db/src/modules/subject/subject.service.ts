import { Injectable } from "@nestjs/common";

import { SubjectCategory } from "./subject-category.entity";
import {
  SUBJECT_CATEGORY_SEEDS,
  SUBJECT_DETAIL_CATEGORY_SLUGS,
} from "./subject.constants";
import { Subject } from "./subject.entity";
import { differsFrom } from "./subject.utilities";

import type { LookupBase } from "./lookup-base.entity";
import type { SubjectDetail } from "./subject-detail.entity";
import type {
  DetailSeed,
  LookupSeed,
  PlainCategory,
  SubjectCategorySeed,
  SubjectSeed,
  SymbolicSeed,
} from "./subject.types";
import type { SymbolicEntity } from "./symbolic.entity";
import type { EntityManager } from "typeorm";

/**
 * Seeds the subject categories, and is the one idempotent seeding helper every
 * later subject and lookup seed goes through: `seedSubjects` for a category's
 * subjects, `seedDetail` and `seedPlainCategory` for their typed rows, and
 * `seedLookups` for a lookup table.
 */
@Injectable()
export class SubjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws unless the entity's table holds the subjects of the category the subject belongs to. */
  private async assertDetailCategory(
    entityManager: EntityManager,
    entity: new () => SubjectDetail,
    subject: Subject,
  ): Promise<void> {
    const expectedSlug = SUBJECT_DETAIL_CATEGORY_SLUGS.get(entity);

    if (expectedSlug === undefined) {
      throw new Error(
        `The entity ${entity.name} is not registered to a subject category.`,
      );
    }

    const { category } = await entityManager
      .getRepository(Subject)
      .findOneOrFail({
        relations: { category: true },
        where: { id: subject.id },
      });

    if (category.slug !== expectedSlug) {
      throw new Error(
        `The subject ${subject.name} belongs to the category ${category.slug}, but ${entity.name} holds ${expectedSlug} subjects.`,
      );
    }
  }

  /** Throws, naming the repeats, when two seeds of one category share a name or a slug. */
  private assertDistinct(
    categorySlug: string,
    seeds: readonly SubjectSeed[],
  ): void {
    for (const field of ["name", "slug"] as const) {
      const values = seeds.map((seed) => seed[field]);
      const repeated = [
        ...new Set(values.filter((value, at) => values.indexOf(value) !== at)),
      ];

      if (repeated.length > 0) {
        throw new Error(
          `The ${categorySlug} seeds repeat the ${field}: ${repeated.join(", ")}.`,
        );
      }
    }
  }

  /** Copies the seed's four symbolic fields onto `row`, reporting whether any changed. */
  private copySymbolicFields(row: SymbolicEntity, seed: SymbolicSeed): boolean {
    const emoji = seed.emoji ?? null;
    const link = seed.link ?? null;
    const meaning = seed.meaning ?? null;
    const symbol = seed.symbol ?? null;
    const changed =
      row.emoji !== emoji ||
      row.link !== link ||
      row.meaning !== meaning ||
      row.symbol !== symbol;

    row.emoji = emoji;
    row.link = link;
    row.meaning = meaning;
    row.symbol = symbol;

    return changed;
  }

  /** Reads the category a seed names, throwing when the category was never seeded. */
  private async findCategory(
    entityManager: EntityManager,
    categorySlug: string,
  ): Promise<SubjectCategory> {
    const category = await entityManager
      .getRepository(SubjectCategory)
      .findOneBy({ slug: categorySlug });

    if (category === null) {
      throw new Error(`The subject category ${categorySlug} does not exist.`);
    }

    return category;
  }

  /** Seeds one category, writing only what differs. */
  private async seedCategory(
    entityManager: EntityManager,
    seed: SubjectCategorySeed,
  ): Promise<void> {
    const repository = entityManager.getRepository(SubjectCategory);
    const row =
      (await repository.findOneBy({ slug: seed.slug })) ??
      repository.create({ slug: seed.slug });

    if (row.name !== seed.name) {
      row.name = seed.name;
      await repository.save(row);
    }
  }

  // 🌎 Public Methods

  /**
   * Reads every typed row of `entity` by the name of its subject, so a seed can
   * link to rows an earlier module seeded.
   */
  public async loadDetails<Detail extends SubjectDetail>(
    entityManager: EntityManager,
    entity: new () => Detail,
  ): Promise<ReadonlyMap<string, Detail>> {
    const rows = await entityManager
      .getRepository<SubjectDetail>(entity)
      .find({ relations: { subject: true } });

    return new Map(
      rows
        .filter((row): row is Detail => row instanceof entity)
        .map((row) => [row.subject.name, row]),
    );
  }

  /**
   * Loads every subject category through `entityManager`, which the caller
   * runs in a transaction. Idempotent: it adds and updates, and never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    for (const seed of SUBJECT_CATEGORY_SEEDS) {
      await this.seedCategory(entityManager, seed);
    }
  }

  /**
   * Makes `subject` have one `entity` row holding `values`, writing only what
   * differs. Throws when the subject belongs to another category than the one
   * the entity's table represents. Every link of the entity must be in `values`: the existing row is
   * read with its links as ids, so a link left out would be saved as an id.
   */
  public async seedDetail<Detail extends SubjectDetail>(
    entityManager: EntityManager,
    detail: DetailSeed<Detail>,
  ): Promise<Detail> {
    const { entity, subject, values = {} } = detail;

    await this.assertDetailCategory(entityManager, entity, subject);

    const repository = entityManager.getRepository<SubjectDetail>(entity);
    const existingRow = await repository.findOne({
      loadRelationIds: true,
      where: { subject: { id: subject.id } },
    });

    if (existingRow instanceof entity && !differsFrom(existingRow, values)) {
      return existingRow;
    }

    const row = existingRow instanceof entity ? existingRow : new entity();

    Object.assign(row, { subject, ...values });
    await repository.save(row);

    return row;
  }

  /**
   * Makes the lookup table `lookupEntity` hold `seeds`, matching on name and
   * writing only what differs. Idempotent; it never deletes. Returns the rows
   * by name, so a seed can link to them. Each entity class passed here is a
   * `LookupBase` registered in `DATABASE_ENTITIES`. A lookup that adds columns
   * of its own states them in each seed's `columns`, and every link of the
   * lookup in them too: the existing row is read with its links as ids.
   */
  public async seedLookups<Lookup extends LookupBase>(
    entityManager: EntityManager,
    lookupEntity: new () => Lookup,
    seeds: readonly LookupSeed<NoInfer<Lookup>>[],
  ): Promise<ReadonlyMap<string, Lookup>> {
    const repository = entityManager.getRepository<LookupBase>(lookupEntity);
    const rows = new Map<string, Lookup>();

    for (const seed of seeds) {
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { name: seed.name },
      });
      const row =
        existingRow instanceof lookupEntity
          ? existingRow
          : Object.assign(new lookupEntity(), { name: seed.name });

      const values = seed.columns ?? {};
      const columnsChanged = differsFrom(row, values);
      const symbolsChanged = this.copySymbolicFields(row, seed);

      if (columnsChanged || symbolsChanged) {
        Object.assign(row, values);
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }

  /**
   * Seeds a category's subjects, then one typed row for each that adds no
   * column of its own. Returns the typed rows by subject name.
   */
  public async seedPlainCategory<Detail extends SubjectDetail>(
    entityManager: EntityManager,
    category: PlainCategory<Detail>,
  ): Promise<ReadonlyMap<string, Detail>> {
    const subjects = await this.seedSubjects(
      entityManager,
      category.slug,
      category.seeds,
    );
    const details = new Map<string, Detail>();

    for (const [name, subject] of subjects) {
      details.set(
        name,
        await this.seedDetail(entityManager, {
          entity: category.entity,
          subject,
        }),
      );
    }

    return details;
  }

  /**
   * Makes `categorySlug` hold `seeds`, matching on slug and writing only what
   * differs. Idempotent; it never deletes. Returns the rows by name, so a
   * category's own table can link to them. The category must be seeded first,
   * which `seed` does. Throws when two seeds share a name or a slug, because
   * both are unique within a category and every caller keys the result by name.
   * The order is checked at commit, so run it inside a transaction: seeds may
   * then shift or swap orders.
   */
  public async seedSubjects(
    entityManager: EntityManager,
    categorySlug: string,
    seeds: readonly SubjectSeed[],
  ): Promise<ReadonlyMap<string, Subject>> {
    this.assertDistinct(categorySlug, seeds);

    const category = await this.findCategory(entityManager, categorySlug);
    const repository = entityManager.getRepository(Subject);
    const rows = new Map<string, Subject>();

    for (const seed of seeds) {
      const row =
        (await repository.findOneBy({
          category: { id: category.id },
          slug: seed.slug,
        })) ?? repository.create({ category, slug: seed.slug });
      const symbolsChanged = this.copySymbolicFields(row, seed);

      if (
        symbolsChanged ||
        row.name !== seed.name ||
        row.order !== seed.order
      ) {
        row.name = seed.name;
        row.order = seed.order;
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }
}
