// 🔧 Utilities

/** Whether any field in `values` differs from the same field of `existing`. */
export function differsFrom(existing: object, values: object): boolean {
  const existingFields = new Map<string, unknown>(Object.entries(existing));
  const valueFields = new Map<string, unknown>(Object.entries(values));

  return [...valueFields].some(
    ([field, value]) =>
      comparable(existingFields.get(field)) !== comparable(value),
  );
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

/** Reads a relation as the id of the row it points to, and any other value as itself. */
function comparable(value: unknown): unknown {
  return typeof value === "object" && value !== null && "id" in value
    ? value.id
    : value;
}
