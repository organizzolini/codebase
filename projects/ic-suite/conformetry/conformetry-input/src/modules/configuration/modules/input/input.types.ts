// 🏷️ Types

import type { JsonSchemaDefinition } from "../../configuration.types";

/** Arguments for resolving inputs from values the caller already has. */
export interface ResolveInputsFromValuesArguments {
  providedInputs: Record<string, string | undefined>;
  schema: JsonSchemaDefinition;
}
