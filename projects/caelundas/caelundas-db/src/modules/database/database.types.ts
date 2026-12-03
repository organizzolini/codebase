// 🏷️ Types

/** One statement, with its parameters and the schema each row must meet. */
export interface Statement<Row> {
  parameters: readonly unknown[];
  schema: { parse: (value: unknown) => Row };
  sql: string;
}
