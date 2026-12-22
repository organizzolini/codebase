import { glob } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";
import {
  DataSource,
  getMetadataArgsStorage as getMetadataArgumentsStorage,
} from "typeorm";
import { ConnectionMetadataBuilder } from "typeorm/connection/ConnectionMetadataBuilder.js";
import { z } from "zod";

import { PluralSnakeNamingStrategy } from "../../../postgresql/postgresql.constants";
import { withGeneratedEdges } from "../../../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import {
  POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA,
  POSTGRESQL_ERD_MODEL_SCHEMA,
  POSTGRESQL_ERD_RELATION_RESOLVER_SCHEMA,
} from "../../postgresql-erd.constants";

import type { GraphEntity } from "../../../render/modules/render-entities/render-entities.types";
import type {
  PostgresqlErdEntityClass,
  PostgresqlErdEntityDetails,
  PostgresqlErdMetadataStorage,
  PostgresqlErdModel,
} from "../../postgresql-erd.types";
import type { EntityMetadata } from "typeorm";

/** Reads TypeORM entity metadata into the validated ERD model. */
@Injectable()
export class PostgresqlErdModelService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One derived table's columns, and a many-to-one relation per foreign key. */
  private derivedTable(
    metadata: EntityMetadata,
    drawnNames: ReadonlyMap<unknown, string>,
  ): PostgresqlErdEntityDetails {
    return {
      columns: metadata.columns.map((column) => ({
        name: column.databaseName,
        nullable: column.isNullable,
        primaryKey: column.isPrimary,
        type:
          typeof column.type === "function" ? column.type.name : column.type,
      })),
      kind:
        metadata.tableType === "closure-junction"
          ? "closure-table"
          : "join-table",
      name: metadata.tableName,
      relations: metadata.foreignKeys.map((foreignKey) => ({
        cardinality: "many-to-one",
        name: foreignKey.columnNames.join(", "),
        target:
          drawnNames.get(foreignKey.referencedEntityMetadata.target) ??
          foreignKey.referencedEntityMetadata.tableName,
      })),
      tableName: metadata.tableName,
    };
  }

  /**
   * Finds every glob's resolved files, or none for an entity-free project; a
   * glob that matches nothing beside one that matches is a mistake.
   */
  private async findEntityFiles(fileGlobs: string[]): Promise<string[]> {
    const files = new Set<string>();
    const unmatched: string[] = [];

    for (const pattern of fileGlobs) {
      let isMatched = false;

      for await (const file of glob(pattern)) {
        files.add(path.resolve(file));
        isMatched = true;
      }

      if (!isMatched) unmatched.push(pattern);
    }

    if (files.size > 0 && unmatched.length > 0) {
      throw new Error(`No files matched entity globs: ${unmatched.join(", ")}`);
    }

    return [...files].toSorted();
  }

  /**
   * Reads column options or emitted property types across an entity's bases.
   */
  private getEntityColumns(
    targets: PostgresqlErdEntityClass[],
    storage: PostgresqlErdMetadataStorage,
  ): PostgresqlErdEntityDetails["columns"] {
    return storage.columns
      .filter(({ target }) => {
        const parsedTarget =
          POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA.safeParse(target);

        return parsedTarget.success && targets.includes(parsedTarget.data);
      })
      .map((column) => {
        const reflectedType: unknown = this.isEntityClass(column.target)
          ? Reflect.getMetadata(
              "design:type",
              column.target.prototype,
              column.propertyName,
            )
          : undefined;
        const type: unknown = column.options.type ?? reflectedType;
        const parsedType = z
          .union([z.string(), POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA])
          .parse(type);

        return {
          name: column.options.name ?? column.propertyName,
          nullable: column.options.nullable ?? false,
          primaryKey: column.options.primary ?? false,
          type: typeof parsedType === "string" ? parsedType : parsedType.name,
        };
      })
      .toSorted(
        (left, right) =>
          Number(right.primaryKey) - Number(left.primaryKey) ||
          left.name.localeCompare(right.name),
      );
  }

  /**
   * Builds one entity record from TypeORM's decorator metadata.
   */
  private getEntityModel(
    entity: PostgresqlErdEntityClass,
    storage: PostgresqlErdMetadataStorage,
  ): PostgresqlErdEntityDetails {
    const targets = this.getEntityTargets(entity);
    const table = storage.tables.find(({ target }) => target === entity);

    return {
      columns: this.getEntityColumns(targets, storage),
      ...(table?.type === "view"
        ? { kind: table.materialized === true ? "materialized-view" : "view" }
        : {}),
      name: entity.name,
      relations: this.getEntityRelations(targets, storage),
      tableName: table?.name ?? entity.name,
    };
  }

  /**
   * Reads relation cardinality and targets without traversing referenced entities.
   */
  private getEntityRelations(
    targets: PostgresqlErdEntityClass[],
    storage: PostgresqlErdMetadataStorage,
  ): PostgresqlErdEntityDetails["relations"] {
    return storage.relations
      .filter(({ target }) => {
        const parsedTarget =
          POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA.safeParse(target);

        return parsedTarget.success && targets.includes(parsedTarget.data);
      })
      .map((relation) => ({
        cardinality: relation.relationType,
        name: relation.propertyName,
        target: this.getRelationTarget(relation.type),
      }))
      .toSorted((left, right) => left.name.localeCompare(right.name));
  }

  /**
   * Lists an entity and its base classes for inherited decorator lookup.
   */
  private getEntityTargets(
    entity: PostgresqlErdEntityClass,
  ): PostgresqlErdEntityClass[] {
    const targets: PostgresqlErdEntityClass[] = [];
    let target: unknown = entity;

    while (this.isEntityClass(target) && target !== Function.prototype) {
      targets.push(target);
      target = Object.getPrototypeOf(target);
    }

    return targets;
  }

  /**
   * Resolves the class name returned by a relation target callback.
   */
  private getRelationTarget(
    relationType: PostgresqlErdMetadataStorage["relations"][number]["type"],
  ): string {
    const relationTarget: unknown = relationType;
    const parsedTarget = z
      .union([z.string(), POSTGRESQL_ERD_RELATION_RESOLVER_SCHEMA])
      .parse(relationTarget);

    if (typeof parsedTarget === "string") {
      return parsedTarget;
    }

    const target: unknown = Reflect.apply(parsedTarget, undefined, []);

    return POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA.parse(target).name;
  }

  /**
   * Imports every matched file and keeps only its exported decorated entity classes.
   */
  private async importEntityFiles(
    files: string[],
  ): Promise<PostgresqlErdEntityClass[]> {
    const storage = getMetadataArgumentsStorage();
    const entities: GraphEntity[] = [];

    for (const file of files) {
      const imported = z
        .record(z.string(), z.unknown())
        .parse(await import(pathToFileURL(file).href));

      for (const value of Object.values(imported)) {
        if (
          this.isGraphEntity(value) &&
          storage.tables.some(({ target }) => target === value)
        ) {
          entities.push(value);
        }
      }
    }

    // Edge entities a `@Graph` generates are exported from no file, so add them.
    return withGeneratedEdges([...new Set(entities)])
      .map((entity) => POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA.parse(entity))
      .toSorted((left, right) => left.name.localeCompare(right.name));
  }

  /**
   * Narrows decorator targets to class constructors.
   */
  private isEntityClass(value: unknown): value is PostgresqlErdEntityClass {
    return typeof value === "function";
  }

  /** Narrows an exported value to a class constructor. */
  private isGraphEntity(value: unknown): value is GraphEntity {
    return typeof value === "function";
  }

  /** Whether `owner` is one of the entities, or a base class one extends. */
  private isListedOrInherited(
    entities: readonly PostgresqlErdEntityClass[],
    owner: unknown,
  ): boolean {
    return entities.some(
      (entity) =>
        entity === owner ||
        (typeof owner === "function" && entity.prototype instanceof owner),
    );
  }

  /**
   * The closure and join tables TypeORM creates for the entities, with foreign
   * keys to their drawn names; none when metadata cannot be built.
   */
  private async readDerivedTables(
    entities: readonly PostgresqlErdEntityClass[],
    drawnNames: ReadonlyMap<unknown, string>,
  ): Promise<PostgresqlErdEntityDetails[]> {
    const dataSource = new DataSource({
      namingStrategy: new PluralSnakeNamingStrategy(),
      type: "postgres",
    });
    let metadatas: EntityMetadata[];

    try {
      metadatas = await new ConnectionMetadataBuilder(
        dataSource,
      ).buildEntityMetadatas([...this.withRelationTargets(entities)]);
    } catch {
      return [];
    }

    return metadatas
      .filter(({ tableType }) =>
        ["closure-junction", "junction"].includes(tableType),
      )
      .map((metadata) => this.derivedTable(metadata, drawnNames))
      .toSorted((left, right) => left.tableName.localeCompare(right.tableName));
  }

  /** The entities, and each class their relations point at, once each. */
  private withRelationTargets(
    entities: readonly PostgresqlErdEntityClass[],
  ): Set<PostgresqlErdEntityClass> {
    const listed = new Set(entities);

    for (const { target: owner, type } of getMetadataArgumentsStorage()
      .relations) {
      if (!this.isListedOrInherited(entities, owner)) continue;
      const resolver = POSTGRESQL_ERD_RELATION_RESOLVER_SCHEMA.safeParse(type);
      const target: unknown = resolver.success
        ? Reflect.apply(resolver.data, undefined, [])
        : undefined;
      const parsed = POSTGRESQL_ERD_ENTITY_CLASS_SCHEMA.safeParse(target);

      if (parsed.success) listed.add(parsed.data);
    }

    return listed;
  }

  // 🌎 Public Methods

  /**
   * Imports matched files and returns validated entity metadata, adding external
   * relation targets as name-only entities.
   */
  async readModel(fileGlobs: string[]): Promise<PostgresqlErdModel> {
    if (fileGlobs.length === 0) {
      throw new Error("No entity file globs were provided.");
    }

    const files = await this.findEntityFiles(fileGlobs);
    const entities = await this.importEntityFiles(files);

    if (files.length > 0 && entities.length === 0) {
      throw new Error(
        `No exported @Entity classes found in matched files for globs: ${fileGlobs.join(", ")}`,
      );
    }

    const storage = getMetadataArgumentsStorage();
    const entityModels = entities.map((entity) =>
      this.getEntityModel(entity, storage),
    );
    const derivedModels = await this.readDerivedTables(
      entities,
      new Map(
        entities.map((entity, index) => [
          entity,
          entityModels[index]?.tableName ?? entity.name,
        ]),
      ),
    );
    const entityNames = new Set(
      entityModels.flatMap(({ name, tableName }) => [name, tableName]),
    );
    const externalEntityNames = new Set<string>();

    for (const entity of entityModels) {
      for (const relation of entity.relations) {
        if (!entityNames.has(relation.target)) {
          externalEntityNames.add(relation.target);
        }
      }
    }

    return POSTGRESQL_ERD_MODEL_SCHEMA.parse({
      entities: [
        ...entityModels,
        ...derivedModels,
        ...[...externalEntityNames].toSorted().map((name) => ({ name })),
      ],
    });
  }
}
