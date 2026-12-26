// 🌎 Public Functions

/** A stored key as every name outside the database writes it. */
export function toExternalKey(key: string): string {
  return key.replaceAll("_", "-");
}

/** `toExternalKey` over a column of stored keys, in Postgres and DuckDB alike. */
export function toExternalKeySql(column: string): string {
  return `replace(${column}, '_', '-')`;
}

// 🔏 Private Functions
