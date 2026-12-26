import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeRowModel,
  OptionGroup,
} from "../../../../attribute-menu.types";

// 🌎 Public Functions

/** The filter a group's ticks are written to, in the filter or "or" edited. */
export function findPicks(
  query: QueryState,
  { either, field }: { either: string | undefined; field: string },
): QueryFilterRule | undefined {
  for (const rule of query.filtering?.rules ?? []) {
    const isOwn = rule.either === either && rule.field === field;

    if (isOwn && rule.operator === "IS") return rule;
  }

  return undefined;
}

/**
 * The query with an option ticked or cleared: one filter, in the options'
 * order, gone with its last one.
 */
export function toggleOption(
  query: QueryState,
  {
    either,
    group: { field, options },
    rule,
    slug,
  }: {
    either: string | undefined;
    group: OptionGroup;
    /** The group's own filter, where it has one. */
    rule: QueryFilterRule | undefined;
    slug: string;
  },
): QueryState {
  const rules = query.filtering?.rules ?? [];
  const held = new Set(rule?.values);

  if (!held.delete(slug)) held.add(slug);

  const values: string[] = [];

  for (const option of options) {
    if (held.has(option.slug)) values.push(option.slug);
  }

  const next = [...rules];
  const written: QueryFilterRule = {
    ...(rule ?? {
      ...(either === undefined ? {} : { either }),
      field,
      operator: "IS",
    }),
    values,
  };

  next.splice(
    rule === undefined ? rules.length : rules.indexOf(rule),
    rule === undefined ? 0 : 1,
    ...(values.length === 0 ? [] : [written]),
  );

  return { ...query, filtering: { rules: next } };
}

/** An attribute's ready-made ranges, a group for each step that has any. */
export function toOptionGroups({ groupingSteps }: Attribute): OptionGroup[] {
  const groups: OptionGroup[] = [];

  for (const { buckets, name, slug } of groupingSteps ?? []) {
    if (buckets?.length) groups.push({ field: slug, name, options: buckets });
  }

  return groups;
}

/** A row for each option, ticked where picked, the rest blocked for a reason. */
export function toOptionRows(
  { options }: OptionGroup,
  {
    blocked,
    picked,
  }: { blocked: string | undefined; picked: ReadonlySet<string> },
): AttributeRowModel[] {
  const rows: AttributeRowModel[] = [];

  for (const { name, slug } of options) {
    rows.push({
      attribute: {
        isDisabled: false,
        isFilteringRequired: false,
        name,
        note: "",
        slug,
      },
      beneath: undefined,
      blocked,
      box: picked.has(slug) ? "on" : "off",
      isDisabled: false,
      isExpanded: undefined,
      path: [slug],
      place: undefined,
      trail: undefined,
    });
  }

  return rows;
}

// 🔏 Private Functions
