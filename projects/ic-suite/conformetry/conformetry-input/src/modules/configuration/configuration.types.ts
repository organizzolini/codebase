// 🏷️ Types

/** JSON Schema fragment for generator inputs: `properties` and `required` only. */
export interface JsonSchemaDefinition {
  [key: string]: unknown;
  properties?: Record<string, unknown>;
}

/** Arguments for resolving generator inputs from raw CLI arguments. */
export interface ResolveGeneratorInputsArguments {
  rawArguments: string[];
  schema: JsonSchemaDefinition;
}

/** One schema-backed input being resolved. */
export interface SchemaInput {
  readonly inputName: string;
  readonly isRequired: boolean;
  readonly propertySchema: unknown;
}
