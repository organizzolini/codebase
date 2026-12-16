// 🏷️ Types

/** JSON Schema fragment for generator inputs: `properties` and `required` only. */
export interface JsonSchemaDefinition {
  [key: string]: unknown;
  properties?: Record<string, unknown>;
}
