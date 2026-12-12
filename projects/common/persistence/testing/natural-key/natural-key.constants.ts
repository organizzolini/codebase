// 🔐 Private Constants

// 🔑 Public Constants

/** The suffix every natural-key unique constraint carries after its table name. */
export const NATURAL_KEY_SUFFIX = "_natural_key";

/** One violation line: the entity lacks a constraint with the expected name. */
export const naturalKeyMissingMessage = (
  entityName: string,
  table: string,
  expected: string,
  found: readonly string[],
): string =>
  `${entityName} (table ${table}) declares no unique constraint named ${expected}${
    found.length > 0 ? `; found ${found.join(", ")}` : ""
  }`;

/** One violation line: the expected constraint names a column the entity lacks. */
export const naturalKeyUnknownColumnMessage = (
  entityName: string,
  expected: string,
  columns: readonly string[],
): string =>
  `${entityName} natural key ${expected} names columns that are not properties: ${columns.join(", ")}`;

/** One violation line: the expected constraint names no columns at all. */
export const naturalKeyNoColumnsMessage = (
  entityName: string,
  expected: string,
): string => `${entityName} natural key ${expected} names no columns`;
