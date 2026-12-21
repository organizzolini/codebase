import { Injectable } from "@nestjs/common";

import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";

import {
  assertDistinct,
  differsFrom,
} from "./modules/subject/subject.utilities";

import type { LookupBase } from "./modules/lookup-base/lookup-base.entities";
import type { Subject } from "./modules/subject/subject.entities";
import type { SymbolicEntity } from "./modules/symbolic/symbolic.entities";
import type {
  LookupSeed,
  SubjectKind,
  SubjectSeed,
  SymbolicSeed,
} from "./subject.types";
import type { EntityManager } from "typeorm";

/**
 * The one idempotent seeding helper every subject and lookup seed goes
 * through: `seedSubjects` for the subjects of one kind, and `seedLookups` for a
 * lookup table.
 */
@Injectable()
export class SubjectService {
  // 🏗 Dependency Injection

  constructor(
    private readonly databaseSeedingService: DatabaseSeedingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Copies the seed's two shared symbolic fields onto `row`, reporting whether any changed. */
  private copySymbolicFields(
    row: Pick<SymbolicEntity, "note" | "symbol">,
    seed: SymbolicSeed,
  ): boolean {
    const note = seed.note ?? null;
    const symbol = seed.symbol ?? null;
    const changed = row.note !== note || row.symbol !== symbol;

    row.note = note;
    row.symbol = symbol;

    return changed;
  }

  /** Writes the seed onto the row; true when any value changed. */
  private update(
    row: Subject,
    seed: SubjectSeed,
    values: Partial<Subject>,
  ): boolean {
    const columnsChanged = differsFrom(row, values);
    const symbolsChanged = this.copySymbolicFields(row, seed);
    const changed =
      columnsChanged ||
      symbolsChanged ||
      row.emoji !== seed.emoji ||
      row.name !== seed.name ||
      row.rank !== seed.rank;

    if (changed) {
      Object.assign(row, values, {
        emoji: seed.emoji,
        name: seed.name,
        rank: seed.rank,
      });
    }

    return changed;
  }

  /** Writes the lookup seed onto the row; true when any value changed. */
  private updateLookup<Lookup extends LookupBase>(
    row: LookupBase,
    seed: LookupSeed | LookupSeed<Lookup>,
  ): boolean {
    const values = seed.columns ?? {};
    const emoji = seed.emoji ?? null;
    const columnsChanged = differsFrom(row, values);
    const symbolsChanged = this.copySymbolicFields(row, seed);
    const changed =
      columnsChanged ||
      symbolsChanged ||
      row.emoji !== emoji ||
      row.name !== seed.name;

    if (changed) {
      Object.assign(row, values, { emoji, name: seed.name });
    }

    return changed;
  }

  // 🌎 Public Methods

  /**
   * Reads every subject of `entity`'s table by name, so a seed can link to rows
   * an earlier module seeded.
   */
  public async loadSubjects<Kind extends Subject>(
    entityManager: EntityManager,
    entity: new () => Kind,
  ): Promise<ReadonlyMap<string, Kind>> {
    const rows = await entityManager.getRepository<Subject>(entity).find();

    return new Map(
      rows
        .filter((row): row is Kind => row instanceof entity)
        .map((row) => [row.name, row]),
    );
  }

  /** Makes `lookupEntity` hold `seeds` by slug, writing only differences and never deleting; returns rows by name. */
  public async seedLookups<Lookup extends LookupBase>(
    entityManager: EntityManager,
    lookupEntity: new () => Lookup,
    seeds: readonly (LookupSeed | LookupSeed<NoInfer<Lookup>>)[],
  ): Promise<ReadonlyMap<string, Lookup>> {
    const repository = entityManager.getRepository<LookupBase>(lookupEntity);
    const rows = new Map<string, Lookup>();

    for (const seed of seeds) {
      const slug = this.databaseSeedingService.slugify(seed.name);
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { slug },
      });
      const row =
        existingRow instanceof lookupEntity
          ? existingRow
          : Object.assign(new lookupEntity(), { name: seed.name, slug });

      if (this.updateLookup(row, seed)) {
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }

  /**
   * Makes the kind's table hold `seeds` by slug, writing only differences and
   * never deleting. Throws on repeated names or slugs; run in a transaction.
   */
  public async seedSubjects<Kind extends Subject, Seed extends SubjectSeed>(
    entityManager: EntityManager,
    { columnsOf = () => ({}), entity }: SubjectKind<Kind, Seed>,
    seeds: readonly Seed[],
  ): Promise<ReadonlyMap<string, Kind>> {
    assertDistinct(entity.name, seeds);

    const repository = entityManager.getRepository<Subject>(entity);
    const rows = new Map<string, Kind>();

    for (const seed of seeds) {
      const slug = seed.slug ?? this.databaseSeedingService.slugify(seed.name);
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { slug },
      });
      const row =
        existingRow instanceof entity
          ? existingRow
          : Object.assign(new entity(), { slug });
      const values = columnsOf(seed);

      if (this.update(row, seed, values)) {
        await repository.save(row);
      }

      rows.set(seed.name, row);
    }

    return rows;
  }
}
