import { GraphQLError, Kind } from "graphql";
import { z } from "zod";

import { ConditionOperator } from "@codebase/interface";
import { postgresEnvironmentSchema } from "@codebase/persistence";

import type {
  SelectionSetNode,
  ValidationContext,
  ValidationRule,
} from "graphql";

// 🔐 Private Constants

/** Root fields scanning the copies; the site sends one an operation. */
const SINGLE_SCAN_FIELDS = ["attributes", "meanders", "meandersByPath"];

/** Adds the response name of each root field; one name runs once. */
const collectRootFields = (
  context: ValidationContext,
  { selections }: SelectionSetNode,
  found: { names: Map<string, Set<string>>; seen: Set<string> },
): void => {
  for (const node of selections) {
    if (node.kind === Kind.FIELD) {
      const names = found.names.get(node.name.value) ?? new Set<string>();
      names.add((node.alias ?? node.name).value);
      found.names.set(node.name.value, names);
    } else if (node.kind === Kind.INLINE_FRAGMENT) {
      collectRootFields(context, node.selectionSet, found);
    } else if (!found.seen.has(node.name.value)) {
      // Once, which also ends a fragment cycle.
      found.seen.add(node.name.value);
      const fragment = context.getFragment(node.name.value);
      if (fragment) collectRootFields(context, fragment.selectionSet, found);
    }
  }
};

// 🔑 Public Constants

/** An `attributes` row's level, from its own columns alone. */
export const ATTRIBUTE_LEVEL_SQL = `case when parent_id is null then 'root' when value_type is not null then 'attribute' else 'value' end`;

/** What a filter on a category's values may compare with. */
export const CATEGORY_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.ALL_OF,
  ConditionOperator.ANY,
];

/** What a filter on a number may compare with. */
export const NUMBER_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.BETWEEN,
  ConditionOperator.AT_LEAST,
  ConditionOperator.AT_MOST,
  ConditionOperator.GREATER_THAN,
  ConditionOperator.LESS_THAN,
  ConditionOperator.ANY,
];

/** More than every attribute, so a root always fits once written out. */
export const EXPANDED_MAXIMUM_LEVELS = 256;

/** The longest slug the database holds. */
export const SLUG_MAXIMUM_LENGTH = 128;

/** Every root alone fits; more spill until the statement times out. */
export const SORTING_MAXIMUM_ATTRIBUTES = 12;

/** The DuckLake threads of every statement on the copies. */
export const ANALYTICAL_QUERY_THREADS = 2;

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "meanderaw" }),
  MEANDERAW_API_CORS_ORIGINS: z
    .string()
    .default("*")
    .transform((origins) =>
      origins
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ),
  MEANDERAW_API_LIGHTSHIP_PORT: z.coerce.number().default(9000),
  MEANDERAW_API_PORT: z.coerce.number().default(8367),
});

/** Refuses a second of a root field that scans the copies. */
export const singleScanRule: ValidationRule = (context) => ({
  OperationDefinition(operation): void {
    const names = new Map<string, Set<string>>();
    const found = { names, seen: new Set<string>() };
    collectRootFields(context, operation.selectionSet, found);

    for (const field of SINGLE_SCAN_FIELDS) {
      if ((names.get(field)?.size ?? 0) < 2) continue;
      context.reportError(
        new GraphQLError(
          `One operation may ask for ${field} once. Send each in an operation of its own.`,
          { nodes: operation },
        ),
      );
    }
  },
});
