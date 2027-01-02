import { useState } from "react";

import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../../../query-link/components/query-language/query-language.types";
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

// 🔐 Private Constants

/** What heads an attribute's own values. */
const VALUES_HEADING = "Values";

// 🧩 Hook

/**
 * Gives the groups to tick under an attribute's inputs: its own values, then one for each step that has ready-made ranges.
 */
export function useOptionGroups(
  properties: Readonly<UseOptionGroupsProperties>,
): UseOptionGroupsResult {
  const { attribute, either, onChange, query, values } = properties;
  const own = toValuesGroup(attribute, values);
  const steps = toSteps(attribute);
  const initial = toOpened(query, { either, own, steps });

  // 🪝 Hooks
  const [opened, setOpened] = useState<ReadonlySet<string>>(initial);

  // 🏗 Setup
  const isLone = steps.length + (own === undefined ? 0 : 1) === 1;

  // 💪 Handlers
  const toggle = (field: string): void => {
    const next = new Set(opened);

    if (!next.delete(field)) next.add(field);

    setOpened(next);
  };
  const toToggle = (field: string): (() => void) | undefined =>
    isLone
      ? undefined
      : () => {
          toggle(field);
        };
  const groups: OptionGroupBinding[] = [];

  if (own !== undefined) {
    groups.push({
      ...own,
      isOpen: isLone || opened.has(own.field),
      onToggle: toToggle(own.field),
    });
  }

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
      onToggle: toToggle(field),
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

/** The groups open at first: those with picks, else the first. */
function toOpened(
  query: QueryState,
  {
    either,
    own,
    steps,
  }: {
    either: string | undefined;
    own: OptionGroupBinding | undefined;
    steps: readonly OptionStep[];
  },
): Set<string> {
  const picked = new Set(
    own !== undefined && own.picked > 0 ? [own.field] : [],
  );

  for (const rule of query.filtering?.rules ?? []) {
    const isPick = rule.either === either && rule.operator === "IS";

    for (const { slug } of steps) {
      if (isPick && rule.field === slug && rule.values.length > 0) {
        picked.add(slug);
      }
    }
  }

  return picked.size > 0
    ? picked
    : new Set([own?.field ?? steps[0]?.slug ?? ""]);
}

/** A row for each range, ticked where picked. */
function toOptionRows(
  { buckets }: OptionStep,
  picked: ReadonlySet<string>,
): AttributeRowModel[] {
  const rows: AttributeRowModel[] = [];

  for (const { name, slug } of buckets) {
    rows.push({
      attribute: { ...BARE_ATTRIBUTE, name, slug },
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

/** The group of the attribute's own values, where it lists any. */
function toValuesGroup(
  { slug }: Attribute,
  values: UseOptionGroupsProperties["values"],
): OptionGroupBinding | undefined {
  if (values.rows.length === 0) return undefined;

  let picked = 0;

  for (const { box } of values.rows) picked += box === "on" ? 1 : 0;

  return {
    ...values,
    field: slug,
    isOpen: false,
    name: VALUES_HEADING,
    onToggle: undefined,
    picked,
    // Each row's own tick is tried against the most, as the tree's are.
    rulesWithOneMore: [],
  };
}
