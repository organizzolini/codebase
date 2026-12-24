import type { SkyfieldInput } from "./skyfield-input.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A query's input with every default applied, its slugs normalized. */
export type ParsedSkyfieldInput = Required<GraphQLData<SkyfieldInput>>;
