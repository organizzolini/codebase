// 🌎 Public Functions

/**
 * Quotes a schema-qualified `table` as `"schema"."table"`, doubling any
 * quote inside either part. The first dot separates the two.
 */
export function quotePostgresTable(table: string): string {
  const dot = table.indexOf(".");
  return [table.slice(0, dot), table.slice(dot + 1)]
    .map((part) => `"${part.replaceAll('"', '""')}"`)
    .join(".");
}

// 🔏 Private Functions
