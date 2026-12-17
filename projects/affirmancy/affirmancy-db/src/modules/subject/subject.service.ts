import { Injectable } from "@nestjs/common";

import { SUBJECT_ENTITIES } from "./subject.constants";

import type { LookupBase } from "./modules/lookup-base/lookup-base.entities";
import type {
  SubjectEntity,
  SubjectReference,
  SubjectType,
} from "./modules/subject/subject-type.types";
import type { Subject } from "./modules/subject/subject.entities";
import type { SymbolicEntity } from "./modules/symbolic/symbolic.entities";
import type {
  LookupSeed,
  SubjectKind,
  SubjectSeed,
  SymbolicSeed,
} from "./subject.types";
import type { DataSource, EntityManager } from "typeorm";

/**
 * The one idempotent seeding helper every subject and lookup seed goes
 * through: `seedSubjects` for the subjects of one kind, and `seedLookups` for a
 * lookup table.
 */
@Injectable()
export class SubjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads a relation as the id of the row it points to, and any other value as itself. */
  private comparable(value: unknown): unknown {
    return typeof value === "object" && value !== null && "id" in value
      ? value.id
      : value;
  }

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
    const columnsChanged = this.differsFrom(row, values);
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
    const columnsChanged = this.differsFrom(row, values);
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

  /** Throws, naming the repeats, when two seeds of one table share a name or a slug. */
  public assertDistinct(
    entityName: string,
    seeds: readonly { readonly name: string; readonly slug?: string }[],
  ): void {
    const fields = {
      name: seeds.map((seed) => seed.name),
      slug: seeds.map((seed) => seed.slug ?? this.slugify(seed.name)),
    };

    for (const [field, values] of Object.entries(fields)) {
      const repeated = [
        ...new Set(values.filter((value, at) => values.indexOf(value) !== at)),
      ];

      if (repeated.length > 0) {
        throw new Error(
          `The ${entityName} seeds repeat the ${field}: ${repeated.join(", ")}.`,
        );
      }
    }
  }

  /** Whether any field in `values` differs from the same field of `existing`. */
  public differsFrom(existing: object, values: object): boolean {
    const existingFields = new Map<string, unknown>(Object.entries(existing));
    const valueFields = new Map<string, unknown>(Object.entries(values));

    return [...valueFields].some(
      ([field, value]) =>
        this.comparable(existingFields.get(field)) !== this.comparable(value),
    );
  }

  /** Reads the subject a reference names, throwing when its table does not hold it. */
  public async findSubject(
    source: Pick<DataSource, "getRepository">,
    { subjectId, subjectType }: SubjectReference,
  ): Promise<Subject> {
    const subject = await source
      .getRepository<Subject>(this.subjectEntityOf(subjectType))
      .findOneBy({ id: subjectId });

    if (subject === null) {
      throw new Error(`There is no ${subjectType} with the id ${subjectId}.`);
    }

    return subject;
  }

  /** Reads the row a nullable link names, or null when the seed has none. */
  public linkedRow<Row>(
    rows: ReadonlyMap<string, Row>,
    name: null | string,
  ): null | Row {
    return name === null ? null : this.requireRow(rows, name);
  }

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

  /** Reads the row a seed names, throwing when it is missing. */
  public requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row {
    const row = rows.get(name);

    if (row === undefined) {
      throw new Error(`There is no seeded row named ${name}.`);
    }

    return row;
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
      const slug = this.slugify(seed.name);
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
    this.assertDistinct(entity.name, seeds);

    const repository = entityManager.getRepository<Subject>(entity);
    const rows = new Map<string, Kind>();

    for (const seed of seeds) {
      const slug = seed.slug ?? this.slugify(seed.name);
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

  /** Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated. */
  public slugify(name: string): string {
    return name
      .normalize("NFD")
      .replaceAll(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/gu, "-")
      .replaceAll(/^-+|-+$/gu, "");
  }

  /** The entity whose table holds the subjects of `subjectType`. */
  public subjectEntityOf(subjectType: SubjectType): SubjectEntity {
    const entity = SUBJECT_ENTITIES.find(
      (candidate) => candidate.subjectType === subjectType,
    );

    if (entity === undefined) {
      throw new Error(`There is no subject type ${subjectType}.`);
    }

    return entity;
  }
}
