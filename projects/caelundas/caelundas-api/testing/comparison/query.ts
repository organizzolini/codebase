/**
 * A recorded request's inputs, written as the shared query says them. A stored
 * key joins its attribute and value with `_`, so its attribute is read off it.
 */

import { z } from "zod";

import { toExternalKey } from "../../src/modules/attributes/attributes.utilities";

/** A stored time key or step, split into its step and value. */
const STEP =
  /^(?<step>(?:end_)?(?:day|week|month|year|decade|century|weekday|hour))(?:_\d[\d_]*)?$/u;

/** The shared operator of each recorded one; some are negated. */
const OPERATORS: Readonly<Record<string, readonly [string, boolean]>> = {
  BETWEEN: ["BETWEEN", false],
  CONTAINS: ["CONTAINS", false],
  EQ: ["IS", false],
  GT: ["GREATER_THAN", false],
  GTE: ["AT_LEAST", false],
  IS_ANY_OF: ["IS", false],
  IS_NONE_OF: ["IS", true],
  LT: ["LESS_THAN", false],
  LTE: ["AT_MOST", false],
  NEQ: ["IS", true],
  NOT_BETWEEN: ["BETWEEN", true],
  NOT_CONTAINS: ["CONTAINS", true],
};

/** One filter item as recorded: a rule, or a group of items. */
const itemSchema = z.object({
  combinator: z.enum(["AND", "OR"]).optional(),
  field: z.string().optional(),
  get items() {
    return z.array(itemSchema).optional();
  },
  negated: z.boolean().optional(),
  operator: z.string().optional(),
  values: z.array(z.string()).optional(),
});

/** What a test asks of one read. */
export interface Asked {
  attributes?: string[];
  filtering?: Node[];
  levels?: string[];
  metrics?: string[];
  page?: number;
  path?: string[];
  size?: number;
  sorting?: { field: string; order: string }[];
}

/** One node of the shared filter tree. */
export type Node =
  | { and: Node[] }
  | { condition: { field: string; operator: string; values: string[] } }
  | { not: Node }
  | { or: Node[] };

/** A recorded item. */
type Item = z.infer<typeof itemSchema>;

/** The attribute or step a stored key belongs to, as the API writes it. */
export function fieldOf(key: string): string {
  const [field = ""] = key.split("_");

  return toExternalKey(STEP.exec(key)?.groups?.["step"] ?? field);
}

/** A condition node. */
export function on(field: string, operator: string, ...values: string[]): Node {
  return { condition: { field, operator, values } };
}

/** The recorded filter as the shared input; none for no rules. */
export function toFiltering(items: unknown): undefined | { root: Node } {
  const nodes = z
    .array(itemSchema)
    .default([])
    .parse(items)
    .map((item) => toNode(item));

  return nodes.length === 0 ? undefined : { root: { and: nodes } };
}

/**
 * The recorded levels as the shared grouping.
 * @throws for a level of anything but one whole field, all a grouping holds.
 */
export function toGrouping(levels: readonly (readonly string[])[]): {
  levels: string[];
} {
  const names = levels.map((entries) => {
    const [entry = ""] = entries;
    const field = fieldOf(entry);

    if (entries.length !== 1 || toExternalKey(entry) !== field) {
      throw new Error(`No level holds ${entries.join(" and ")}.`);
    }

    return field;
  });

  return { levels: names };
}

/** The variables of one read: its filter nodes all holding, over one page. */
export function toVariables({
  attributes,
  filtering = [],
  levels,
  metrics,
  page = 1,
  path,
  size = 100,
  sorting,
}: Asked = {}): Record<string, unknown> {
  return {
    metrics,
    query: {
      ...(filtering.length > 0 && { filtering: { root: { and: filtering } } }),
      ...(levels && { grouping: { levels } }),
      pagination: { page, size },
      path,
      ...(attributes && { selecting: { attributes } }),
      ...(sorting && { sorting: { levels: sorting } }),
    },
  };
}

/** One recorded item as a node. */
function toNode(item: Item): Node {
  const {
    combinator,
    field,
    items,
    negated,
    operator = "",
    values = [],
  } = item;
  const [asked, isOpposite] = OPERATORS[operator] ?? [operator, false];
  let node: Node;

  if (items !== undefined) {
    const children = items.map((child) => toNode(child));
    node = combinator === "OR" ? { or: children } : { and: children };
  } else if (field === undefined) {
    node = toUnion(values);
  } else {
    node = {
      condition: {
        field: field === "duration-minutes" ? "duration" : toExternalKey(field),
        operator: asked,
        values: operator.startsWith("IS_")
          ? values.map((value) => toExternalKey(value))
          : values,
      },
    };
  }

  return (negated === true) === isOpposite ? node : { not: node };
}

/** A rule naming no field: any of its keys, an `or` across their attributes. */
function toUnion(keys: readonly string[]): Node {
  const byField = new Map<string, string[]>();

  for (const key of keys) {
    const field = fieldOf(key);

    byField.set(field, [...(byField.get(field) ?? []), toExternalKey(key)]);
  }

  const conditions = [...byField].map(([field, values]): Node => ({
    condition: { field, operator: "IS", values },
  }));
  const [first] = conditions;

  return conditions.length === 1 && first !== undefined
    ? first
    : { or: conditions };
}
