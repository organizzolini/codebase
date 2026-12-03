import { Injectable } from "@nestjs/common";

import { slugify } from "../database/database.utilities";

import { SubjectCategory } from "./modules/subject-category/subject-category.entity";
import { Subject } from "./modules/subject/subject.entity";
import {
  SUBJECT_CATEGORY_SEEDS,
  SUBJECT_DETAIL_CATEGORY_SLUGS,
} from "./subject.constants";
import { differsFrom } from "./subject.utilities";

import type { SeedingService } from "../database/database.types";
import type { LookupBase } from "./modules/lookup-base/lookup-base.entity";
import type { SubjectDetail } from "./modules/subject-detail/subject-detail.entity";
import type { SymbolicEntity } from "./modules/symbolic/symbolic.entity";
import type {
  DetailSeed,
  LookupSeed,
  PlainCategory,
  SubjectCategorySeed,
  SubjectSeed,
  SymbolicSeed,
} from "./subject.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the subject categories, and is the one idempotent seeding helper every
 * later subject and lookup seed goes through: `seedSubjects` for a category's
 * subjects, `seedDetail` and `seedPlainCategory` for their typed rows, and
 * `seedLookups` for a lookup table.
 */
@Injectable()
export class SubjectService implements SeedingService {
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
    const fields = {
      name: seeds.map((seed) => seed.name),
      slug: seeds.map((seed) => seed.slug ?? slugify(seed.name)),
    };

    for (const [field, values] of Object.entries(fields)) {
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
    const slug = seed.slug ?? slugify(seed.name);
    const row =
      (await repository.findOneBy({ slug })) ?? repository.create({ slug });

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
   * Makes `subject` have one `entity` row holding `values`, writing only
   * differences. Throws on a category mismatch; `values` must state every link.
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
   * Makes `lookupEntity` hold `seeds` by slug (derived from each name), writing
   * only differences, a changed name included; never deletes. Returns rows by
   * name; seeds state every link.
   */
  public async seedLookups<Lookup extends LookupBase>(
    entityManager: EntityManager,
    lookupEntity: new () => Lookup,
    seeds: readonly LookupSeed<NoInfer<Lookup>>[],
  ): Promise<ReadonlyMap<string, Lookup>> {
    const repository = entityManager.getRepository<LookupBase>(lookupEntity);
    const rows = new Map<string, Lookup>();

    for (const seed of seeds) {
      const slug = slugify(seed.name);
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { slug },
      });
      const row =
        existingRow instanceof lookupEntity
          ? existingRow
          : Object.assign(new lookupEntity(), { name: seed.name, slug });

      const values = seed.columns ?? {};
      const columnsChanged = differsFrom(row, values);
      const symbolsChanged = this.copySymbolicFields(row, seed);
      const nameChanged = row.name !== seed.name;

      if (columnsChanged || symbolsChanged || nameChanged) {
        Object.assign(row, values, { name: seed.name });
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
   * Makes `categorySlug` hold `seeds` by slug, writing only differences; never
   * deletes. Throws on repeated names or slugs; run in a transaction.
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
      const slug = seed.slug ?? slugify(seed.name);
      const row =
        (await repository.findOneBy({
          category: { id: category.id },
          slug,
        })) ?? repository.create({ category, slug });
      const symbolsChanged = this.copySymbolicFields(row, seed);

      if (symbolsChanged || row.name !== seed.name || row.rank !== seed.rank) {
        row.name = seed.name;
        row.rank = seed.rank;
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }
}
