import { SCHEMA_QUERY } from "./schema-description.constants";

import type { DataSource } from "typeorm";

// 🌎 Public Functions

/** Every object of the enumerrans schemas, for comparing two databases. */
export async function describeSchema(
  dataSource: DataSource,
): Promise<string[]> {
  const rows = await dataSource.query<{ line: string }[]>(SCHEMA_QUERY);

  return rows.map(({ line }) => line);
}
