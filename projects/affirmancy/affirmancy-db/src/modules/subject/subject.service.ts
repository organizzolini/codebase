import { Injectable } from "@nestjs/common";

import { SubjectCategory } from "./subject-category.entity";
import { SUBJECT_CATEGORY_SEEDS } from "./subject.constants";
import { Subject } from "./subject.entity";

import type { LookupBase } from "./lookup-base.entity";
import type {
  LookupSeed,
  SubjectCategorySeed,
  SubjectSeed,
  SymbolicSeed,
} from "./subject.types";
import type { SymbolicEntity } from "./symbolic.entity";
import type { EntityManager } from "typeorm";

/**
 * Seeds the subject categories, and is the one idempotent seeding helper every
 * later subject and lookup seed goes through: `seedSubjects` for a category's
 * subjects and `seedLookups` for a lookup table.
 */
@Injectable()
export class SubjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
   * Loads every subject category through `entityManager`, which the caller
   * runs in a transaction. Idempotent: it adds and updates, and never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    for (const seed of SUBJECT_CATEGORY_SEEDS) {
      await this.seedCategory(entityManager, seed);
    }
  }

  /**
   * Makes the lookup table `lookupEntity` hold `seeds`, matching on name and
   * writing only what differs. Idempotent; it never deletes. Returns the rows
   * by name, so a seed can link to them. Each entity class passed here is a
   * `LookupBase` registered in `DATABASE_ENTITIES`.
   */
  public async seedLookups<Lookup extends LookupBase>(
    entityManager: EntityManager,
    lookupEntity: new () => Lookup,
    seeds: readonly LookupSeed[],
  ): Promise<ReadonlyMap<string, Lookup>> {
    const repository = entityManager.getRepository<LookupBase>(lookupEntity);
    const rows = new Map<string, Lookup>();

    for (const seed of seeds) {
      const existingRow = await repository.findOneBy({ name: seed.name });
      const row =
        existingRow instanceof lookupEntity
          ? existingRow
          : Object.assign(new lookupEntity(), { name: seed.name });

      if (this.copySymbolicFields(row, seed)) {
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }

  /**
   * Makes `categorySlug` hold `seeds`, matching on slug and writing only what
   * differs. Idempotent; it never deletes. Returns the rows by name, so a
   * category's own table can link to them. The category must be seeded first,
   * which `seed` does.
   */
  public async seedSubjects(
    entityManager: EntityManager,
    categorySlug: string,
    seeds: readonly SubjectSeed[],
  ): Promise<ReadonlyMap<string, Subject>> {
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
