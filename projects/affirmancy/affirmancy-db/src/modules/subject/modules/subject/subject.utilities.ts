import { slugify } from "../../../database/modules/database-seeding/database-seeding.utilities";
import { SUBJECT_ENTITIES } from "../../subject.constants";

import type {
  SubjectEntity,
  SubjectReference,
  SubjectType,
} from "./subject-type.types";
import type { Subject } from "./subject.entities";
import type { DataSource } from "typeorm";

// 🌎 Public Functions

/** Throws, naming the repeats, when two seeds of one table share a name or a slug. */
export function assertDistinct(
  entityName: string,
  seeds: readonly { readonly name: string; readonly slug?: string }[],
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
        `The ${entityName} seeds repeat the ${field}: ${repeated.join(", ")}.`,
      );
    }
  }
}

/** Whether any field in `values` differs from the same field of `existing`. */
export function differsFrom(existing: object, values: object): boolean {
  const existingFields = new Map<string, unknown>(Object.entries(existing));
  const valueFields = new Map<string, unknown>(Object.entries(values));

  return [...valueFields].some(
    ([field, value]) =>
      comparable(existingFields.get(field)) !== comparable(value),
  );
}

/** Reads the subject a reference names, throwing when its table does not hold it. */
export async function findSubject(
  source: Pick<DataSource, "getRepository">,
  { subjectId, subjectType }: SubjectReference,
): Promise<Subject> {
  const subject = await source
    .getRepository<Subject>(subjectEntityOf(subjectType))
    .findOneBy({ id: subjectId });

  if (subject === null) {
    throw new Error(`There is no ${subjectType} with the id ${subjectId}.`);
  }

  return subject;
}

/** Reads the row a nullable link names, or null when the seed has none. */
export function linkedRow<Row>(
  rows: ReadonlyMap<string, Row>,
  name: null | string,
): null | Row {
  return name === null ? null : requireRow(rows, name);
}

/** Reads the row a seed names, throwing when it is missing. */
export function requireRow<Row>(
  rows: ReadonlyMap<string, Row>,
  name: string,
): Row {
  const row = rows.get(name);

  if (row === undefined) {
    throw new Error(`There is no seeded row named ${name}.`);
  }

  return row;
}

/** The entity whose table holds the subjects of `subjectType`. */
export function subjectEntityOf(subjectType: SubjectType): SubjectEntity {
  const entity = SUBJECT_ENTITIES.find(
    (candidate) => candidate.subjectType === subjectType,
  );

  if (entity === undefined) {
    throw new Error(`There is no subject type ${subjectType}.`);
  }

  return entity;
}

// 🔏 Private Functions

/** Reads a relation as the id of the row it points to, and any other value as itself. */
function comparable(value: unknown): unknown {
  return typeof value === "object" && value !== null && "id" in value
    ? value.id
    : value;
}
