import { useState } from "react";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeRowModel,
} from "../../../../../../attribute-menu.types";
import type {
  OptionGroupBinding,
  OptionStep,
  UseOptionGroupsProperties,
  UseOptionGroupsResult,
} from "./use-option-groups.types";

// 🧩 Hook

/**
 * Gives an attribute's ready-made ranges as groups to tick, one for each step that has any.
 */
export function useOptionGroups(
  properties: Readonly<UseOptionGroupsProperties>,
): UseOptionGroupsResult {
  const { attribute, either, onChange, query } = properties;
  const steps = toSteps(attribute);
  const held = new Map<string, QueryFilterRule>();

  for (const { slug } of steps) {
    const rule = findPicks(query, { either, field: slug });

    if (rule !== undefined && rule.values.length > 0) held.set(slug, rule);
  }

  // 🪝 Hooks
  // Those with picks start open, else the first.
  const [opened, setOpened] = useState<ReadonlySet<string>>(
    () => new Set(held.size > 0 ? held.keys() : [steps[0]?.slug ?? ""]),
  );

  // 🏗 Setup
  const isLone = steps.length === 1;

  // 💪 Handlers
  const toggle = (field: string): void => {
    const next = new Set(opened);

    if (!next.delete(field)) next.add(field);

    setOpened(next);
  };
  const groups: OptionGroupBinding[] = [];

  // Loops rather than callbacks keep these call stacks shallow.
  for (const step of steps) {
    const { name, slug: field } = step;
    const rule = findPicks(query, { either, field });

    groups.push({
      field,
      isOpen: isLone || opened.has(field),
      name,
      onTick: (slug) => {
        onChange(toggleOption(query, { either, rule, slug, step }));
      },
      onToggle: isLone
        ? undefined
        : () => {
            toggle(field);
          },
      picked: rule?.values.length ?? 0,
      rows: toOptionRows(step, new Set(rule?.values)),
      rulesWithOneMore: toRulesWithOneMore(query, { either, field, rule }),
    });
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}

// 🔏 Private Functions

/** The filter a step's ticks are written to, in the filter or "or" edited. */
function findPicks(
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
function toggleOption(
  query: QueryState,
  {
    either,
    rule,
    slug,
    step: { buckets, slug: field },
  }: {
    either: string | undefined;
    /** The step's own filter, where it has one. */
    rule: QueryFilterRule | undefined;
    slug: string;
    step: OptionStep;
  },
): QueryState {
  const rules = query.filtering?.rules ?? [];
  const held = new Set(rule?.values);

  if (!held.delete(slug)) held.add(slug);

  const values: string[] = [];

  for (const option of buckets) {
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

/** A row for each range, ticked where picked. */
function toOptionRows(
  { buckets }: OptionStep,
  picked: ReadonlySet<string>,
): AttributeRowModel[] {
  const rows: AttributeRowModel[] = [];

  for (const { name, slug } of buckets) {
    rows.push({
      attribute: {
        isDisabled: false,
        isFilteringRequired: false,
        name,
        note: "",
        slug,
      },
      beneath: undefined,
      blocked: undefined,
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

/** The rules with one more range ticked, whichever it is. */
function toRulesWithOneMore(
  query: QueryState,
  {
    either,
    field,
    rule,
  }: {
    either: string | undefined;
    field: string;
    rule: QueryFilterRule | undefined;
  },
): QueryFilterRule[] {
  const rules: QueryFilterRule[] = [];

  for (const other of query.filtering?.rules ?? []) {
    if (other !== rule) rules.push(other);
  }

  rules.push({
    ...(rule ?? { ...(either === undefined ? {} : { either }), field }),
    operator: "IS",
    values: [...(rule?.values ?? []), field],
  });

  return rules;
}

/** The steps that have ready-made ranges. */
function toSteps({ groupingSteps }: Attribute): OptionStep[] {
  const steps: OptionStep[] = [];

  for (const { buckets, ...step } of groupingSteps ?? []) {
    if (buckets?.length) steps.push({ ...step, buckets });
  }

  return steps;
}
