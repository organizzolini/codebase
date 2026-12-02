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

/** Reads a relation as the id of the row it points to, and any other value as itself. */
function comparable(value: unknown): unknown {
  return typeof value === "object" && value !== null && "id" in value
    ? value.id
    : value;
}
