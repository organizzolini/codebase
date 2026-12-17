import { getMetadataArgsStorage } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../src/modules/postgresql/modules/base-entities/base-entities.entities";
import { PluralSnakeNamingStrategy } from "../../src/modules/postgresql/postgresql.constants";

import {
  NATURAL_KEY_SUFFIX,
  naturalKeyMissingMessage,
  naturalKeyNoColumnsMessage,
  naturalKeyUnknownColumnMessage,
} from "./natural-key.constants";

import type {
  NaturalKeyConstraint,
  NaturalKeyEntity,
} from "./natural-key.types";

/**
 * Throws one error listing every entity extending PostgresqlIdentifiableEntity that lacks a `<table>_natural_key` constraint. Reads metadata, so no database.
 */
export function expectNaturalKeys(entities: readonly NaturalKeyEntity[]): void {
  const violations = entities.flatMap((entity) => naturalKeyViolations(entity));
  if (violations.length > 0) {
    throw new Error(`Natural key check failed:\n${violations.join("\n")}`);
  }
}

/** The uniques TypeORM records on the entity itself; those inherited from a parent class are not read. */
function declaredConstraints(entity: NaturalKeyEntity): NaturalKeyConstraint[] {
  const storage = getMetadataArgsStorage();
  return [
    ...storage.uniques.filter((unique) => unique.target === entity),
    ...storage.indices.filter(
      (index) => index.target === entity && index.unique === true,
    ),
  ];
}

/** The entity followed by each class it extends, up to the root. */
function inheritanceChain(entity: NaturalKeyEntity): NaturalKeyEntity[] {
  const chain: NaturalKeyEntity[] = [];
  for (
    let current: NaturalKeyEntity | null = entity;
    current && current !== Function.prototype;
    current = Object.getPrototypeOf(current) as NaturalKeyEntity | null
  ) {
    chain.push(current);
  }
  return chain;
}

/** Whether TypeORM stores the entity in its parent's table, as a single-table-inheritance child. */
function isSingleTableChild(entity: NaturalKeyEntity): boolean {
  return getMetadataArgsStorage().tables.some(
    (metadata) =>
      metadata.target === entity && metadata.type === "entity-child",
  );
}

/** Every violation for one entity, empty when it conforms, needs no natural key, or shares its parent's table. */
function naturalKeyViolations(entity: NaturalKeyEntity): string[] {
  if (
    isSingleTableChild(entity) ||
    !inheritanceChain(entity).includes(PostgresqlIdentifiableEntity)
  ) {
    return [];
  }
  const table = tableName(entity);
  const expected = `${table}${NATURAL_KEY_SUFFIX}`;
  const constraints = declaredConstraints(entity);
  const named = constraints.find((constraint) => constraint.name === expected);
  if (!named) {
    return [
      naturalKeyMissingMessage(
        entity.name,
        table,
        expected,
        constraints.flatMap((constraint) => constraint.name ?? []),
      ),
    ];
  }
  // shortcut: a columns function needs an instance to resolve, so only its name is checked.
  if (typeof named.columns === "function") {
    return [];
  }
  if (!named.columns?.length) {
    return [naturalKeyNoColumnsMessage(entity.name, expected)];
  }
  const properties = propertyNames(entity);
  const unknown = named.columns.filter((column) => !properties.has(column));
  return unknown.length > 0
    ? [naturalKeyUnknownColumnMessage(entity.name, expected, unknown)]
    : [];
}

/** Every property an entity owns, inherited ones included, columns and relations alike. */
function propertyNames(entity: NaturalKeyEntity): Set<string> {
  const chain = new Set<unknown>(inheritanceChain(entity));
  const storage = getMetadataArgsStorage();
  const owned = [...storage.columns, ...storage.relations].filter((argument) =>
    chain.has(argument.target),
  );
  return new Set(owned.map((argument) => argument.propertyName));
}

/** The table an entity maps to: its declared name, else the project's naming strategy. */
function tableName(entity: NaturalKeyEntity): string {
  const table = getMetadataArgsStorage().tables.find(
    (metadata) => metadata.target === entity,
  );
  return (
    table?.name ?? new PluralSnakeNamingStrategy().tableName(entity.name, "")
  );
}
