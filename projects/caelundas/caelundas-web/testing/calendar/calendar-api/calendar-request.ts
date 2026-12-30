import type {
  CalendarEventsQueryVariables,
  FilterNodeInput,
  SortingFacetInput,
} from "../../../src/graphql/generated/operations";

// 🏷️ Types

/** A `calendarEvents` call, flattened as the mock reads it. */
export interface MockCall {
  filtering?: MockRule[];
  grouping?: string[][];
  pagination?: { page: number; size: number };
  selection?: string[];
  sorting?: SortingFacetInput[];
}

/** One rule or group of a call, as the mock evaluates it. */
export interface MockRule {
  combinator?: "AND" | "OR";
  field?: string;
  items?: MockRule[];
  negated?: boolean;
  operator?: string;
  values?: string[];
}

// 🔐 Private Constants

const COMPARISONS: Readonly<Record<string, readonly [string, string]>> = {
  AT_LEAST: ["GTE", "LT"],
  AT_MOST: ["LTE", "GT"],
  BETWEEN: ["BETWEEN", "NOT_BETWEEN"],
  GREATER_THAN: ["GT", "LTE"],
  IS: ["EQ", "NEQ"],
  LESS_THAN: ["LT", "GTE"],
};

const NUMBER_FIELDS: ReadonlySet<string> = new Set(["duration", "hour"]);
const STEP_FIELDS: ReadonlySet<string> = new Set(["day", "end-day"]);

// 🌎 Public Functions

/** Reads a call's variables into the shape the mock evaluates. */
export function toMockCall({
  metrics,
  query,
}: Omit<CalendarEventsQueryVariables, "paths">): MockCall {
  const { filtering, grouping, pagination, path, selecting, sorting } = query;
  const entries = (grouping?.facets ?? []).map((facet) => [facet]);
  const opened = (path ?? []).map((segment, at): MockRule => {
    const key = segment.slice(segment.indexOf("/") + 1);

    return key === "other"
      ? { negated: true, operator: "IS_ANY_OF", values: entries[at] ?? [] }
      : { operator: "IS_ANY_OF", values: [key] };
  });
  const rules = [...toMockRules(filtering?.root), ...opened];
  const facets = entries.slice(path?.length ?? 0);
  const selection = [
    ...(selecting?.attributes ?? []),
    ...[metrics ?? []].flat(),
  ];

  return {
    ...(rules.length > 0 ? { filtering: rules } : {}),
    ...(facets.length > 0 ? { grouping: facets } : {}),
    pagination,
    ...(selection.length > 0 ? { selection } : {}),
    ...(sorting ? { sorting: sorting.facets } : {}),
  };
}

/** The calls one operation stands for, one a path. */
export function toMockCalls({
  paths,
  query,
  ...asked
}: CalendarEventsQueryVariables): MockCall[] {
  return [paths]
    .flat()
    .map((path) =>
      toMockCall({ ...asked, query: { ...query, path: [path].flat() } }),
    );
}

/** The rules all of which a filter holds. */
export function toMockRules(root: FilterNodeInput | undefined): MockRule[] {
  if (root === undefined) return [];

  const nodes = root.and ?? [root];

  return nodes.map((node) => toMockRule(node));
}

// 🔏 Private Functions

/** Whether a value is a duration's unit rather than minutes. */
function isUnit(value: string): boolean {
  return value.startsWith("duration-");
}

/** One condition, negated or not. */
function toConditionRule(
  { field, operator, values }: NonNullable<FilterNodeInput["condition"]>,
  negated: boolean,
): MockRule {
  if (field === "date") {
    return { field, operator, values };
  }

  if (field === "text") {
    return { field, operator: negated ? "NOT_CONTAINS" : "CONTAINS", values };
  }

  if (operator === "ALL_OF" || operator === "ANY") {
    return { field, ...(negated && { negated }), operator, values };
  }

  // A duration's units are picked values; anything else of it is minutes.
  if (NUMBER_FIELDS.has(field) && !values.some((value) => isUnit(value))) {
    const [held, opposite] = COMPARISONS[operator] ?? [operator, operator];

    return {
      field,
      operator: negated ? opposite : held,
      values,
    };
  }

  // A step's keys name their own step, so the rule names no field.
  if (STEP_FIELDS.has(field)) {
    return {
      ...(negated ? { negated } : {}),
      operator: "IS_ANY_OF",
      values,
    };
  }

  return { field, operator: negated ? "IS_NONE_OF" : "IS_ANY_OF", values };
}

/** One node of the tree. */
function toMockRule(node: FilterNodeInput): MockRule {
  if (node.condition) return toConditionRule(node.condition, false);

  if (node.not) {
    return node.not.condition
      ? toConditionRule(node.not.condition, true)
      : { ...toMockRule(node.not), negated: true };
  }

  const children = node.or ?? node.and ?? [];

  // The edges of a week or day: its starts or its ends, as one rule of keys.
  if (
    node.or &&
    children.every((child) => STEP_FIELDS.has(child.condition?.field ?? ""))
  ) {
    return {
      operator: "IS_ANY_OF",
      values: children.flatMap((child) => child.condition?.values ?? []),
    };
  }

  return {
    combinator: node.or ? "OR" : "AND",
    items: children.map((child) => toMockRule(child)),
  };
}
