import { createElement } from "react";

import { expandLevels, splitLevels } from "@codebase/presentation";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { getSelectedColumnIds } from "../../../../../calendar-frame/events-api.utilities";
import { AttributeIcon } from "../../../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import {
  MAXIMUM_SORTED_ATTRIBUTES,
  NAME_COLUMN,
  ROOT_PREFIX,
} from "../../../../query-string.constants";
import { isOfferedGroup } from "../../../use-group-query/event-group-layouts.utilities";
import { isMetricLayout } from "../../../use-layout-parameters/layout-names.utilities";

import type {
  AttributeFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type { LayoutContext } from "./use-calendar-catalog.types";
import type { Attribute, QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * The query's levels as the site reads them: each root written out as the attributes the layout offers, and none left empty.
 */
export function expandQuery(
  {
    grouping,
    sorting,
  }: Readonly<{
    grouping?: LevelsGrouping | undefined;
    sorting?: undefined | { levels: readonly SortLevelInput[] };
  }>,
  attributes: readonly Attribute[],
): {
  grouping: LevelsGrouping | undefined;
  sorting: undefined | { levels: SortLevelInput[] };
} {
  const grouped = expandGrouped(attributes, grouping);
  const sorted = expandSorted(attributes, sorting?.levels);

  return {
    grouping: grouped,
    sorting: sorted.length > 0 ? { levels: sorted } : undefined,
  };
}

/** A link's sort as a layout's reads take it: each root written out. */
export function expandSort(
  sorting: undefined | { levels: readonly SortLevelInput[] },
  rows: readonly AttributeFieldsFragment[],
  context: Readonly<LayoutContext>,
): SortLevelInput[] | undefined {
  return expandQuery({ sorting }, toLayoutAttributes(rows, context)).sorting
    ?.levels;
}

/** The link's grouping with any root holding the pick written out, for a writer to change. */
export function splitGrouping(
  { levels, ...grouping }: Readonly<LevelsGrouping>,
  field: string,
  attributes: readonly Attribute[],
): LevelsGrouping {
  return { ...grouping, levels: splitLevels(attributes, levels, { field }) };
}

/** The link's sort with any root holding the pick written out, its order kept by each. */
export function splitSort(
  sort: readonly SortLevelInput[],
  field: string,
  attributes: readonly Attribute[],
): SortLevelInput[] {
  const split = new Map<string, SortLevelInput>();

  for (const { field: level, order } of sort) {
    const slugs = splitLevels(attributes, [level], { field, strip: "sort" });

    for (const slug of slugs) {
      if (!split.has(slug)) split.set(slug, { field: slug, order });
    }
  }

  return [...split.values()];
}

/** The icon an attribute or sort stands for: its sort's, else its glyph. */
export function toAttributeIcon(
  attributes: readonly Attribute[],
  sorts: readonly QueryCatalogOption[],
): (attribute: Attribute) => ReactNode {
  const known = new Map<string, Attribute>();
  const drawn = new Map<string, ReactNode>();

  for (const attribute of attributes) known.set(attribute.slug, attribute);
  for (const { icon, slug } of sorts) drawn.set(slug, icon);

  return (attribute): ReactNode => {
    if (drawn.has(attribute.slug)) return drawn.get(attribute.slug);

    const parent = known.get(attribute.parents[0]?.slug ?? "");

    return toGlyph(attribute, parent);
  };
}

/**
 * The API's attributes as a layout offers them, with the table's name column.
 */
export function toLayoutAttributes(
  rows: readonly AttributeFieldsFragment[],
  { columns, layout = "calendar-month" }: LayoutContext,
): Attribute[] {
  const isTable = layout === "table";
  const isMetric = isMetricLayout(layout);
  const shown = new Set(getSelectedColumnIds(columns));
  const attributes: Attribute[] = [];

  // The answer lists roots first, then attributes, then their values.
  for (const row of rows) {
    const [parent] = row.parents;

    if (parent === undefined) {
      attributes.push(row);
      continue;
    }

    const isValue = !parent.slug.startsWith(ROOT_PREFIX);

    attributes.push({
      ...toLayoutAttribute(row, { isValue, layout, shown }),
      isSortable: isSortableOn(row, { isMetric, isTable, isValue, shown }),
    });
  }

  if (isTable) attributes.push(toNameColumn(shown));

  return attributes;
}

// 🔏 Private Functions

/** The grouping's levels written out; none where nothing is left. */
function expandGrouped(
  attributes: readonly Attribute[],
  grouping: LevelsGrouping | undefined,
): LevelsGrouping | undefined {
  const levels: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of expandLevels(attributes, grouping?.levels ?? [])) {
    if (!isRoot(attributes, level)) levels.push(level);
  }

  return grouping && levels.length > 0 ? { ...grouping, levels } : undefined;
}

/** The sorts written out, each attribute once. */
function expandSorted(
  attributes: readonly Attribute[],
  levels: readonly SortLevelInput[] = [],
): SortLevelInput[] {
  const sorted = new Map<string, SortLevelInput>();

  for (const { field, order } of levels) {
    for (const slug of expandLevels(attributes, [field], "sort")) {
      if (!isRoot(attributes, slug) && !sorted.has(slug)) {
        sorted.set(slug, { field: slug, order });
      }
    }
  }

  // A root may stand for more than a sort takes.
  return [...sorted.values()].slice(0, MAXIMUM_SORTED_ATTRIBUTES);
}

/** Whether a slug names a root, which a link keeps and a read never does. */
function isRoot(attributes: readonly Attribute[], slug: string): boolean {
  for (const attribute of attributes) {
    if (attribute.slug === slug) return attribute.parents.length === 0;
  }

  return false;
}

/** Whether it sorts: never by a value or on a metric layout, and on the table only by a column shown. */
function isSortableOn(
  { isSortable, slug }: AttributeFieldsFragment,
  {
    isMetric,
    isTable,
    isValue,
    shown,
  }: Readonly<{
    isMetric: boolean;
    isTable: boolean;
    isValue: boolean;
    shown: ReadonlySet<string>;
  }>,
): boolean {
  if (isValue || isMetric) return false;

  return isSortable && (!isTable || shown.has(slug));
}

/** An attribute's glyph: a root's heads its attributes, a value's is its own. */
function toGlyph(
  { icon, name, slug }: Attribute,
  parent: Attribute | undefined,
): ReactNode {
  if (parent === undefined) {
    return icon ? createElement(AttributeIcon, { name: icon }) : undefined;
  }

  const isValue = parent.parents.length > 0;

  return createElement(AttributeLead, {
    icon: icon ?? undefined,
    ...(isValue && { id: slug }),
    label: isValue ? `${parent.name}${NAME_SEPARATOR}${name}` : name,
  });
}

/** An attribute or value of a root's, with what the layout lets it do. */
function toLayoutAttribute(
  row: AttributeFieldsFragment,
  {
    isValue,
    layout,
    shown,
  }: Readonly<{
    isValue: boolean;
    layout: LayoutName;
    shown: ReadonlySet<string>;
  }>,
): Attribute {
  const isTable = layout === "table";
  const steps: typeof row.groupingSteps = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const step of row.groupingSteps) {
    if (isOfferedGroup(step.slug, layout)) steps.push(step);
  }

  return {
    ...row,
    groupingSteps: steps,
    // A stepped one whose every step the layout refuses is no group.
    isGroupable:
      row.isGroupable && (row.groupingSteps.length === 0 || steps.length > 0),
    // A value is no column, but one the link selects is offered, to be named.
    isSelectable: isTable && (isValue ? shown.has(row.slug) : row.isSelectable),
  };
}

/** The table's name column, which the API holds no attribute of. */
function toNameColumn(shown: ReadonlySet<string>): Attribute {
  return {
    isDisabled: false,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: false,
    isMultivalued: false,
    isSelectable: true,
    isSortable: shown.has(NAME_COLUMN.slug),
    name: NAME_COLUMN.name,
    note: NAME_COLUMN.note,
    parents: [{ order: 0, slug: `${ROOT_PREFIX}event` }],
    slug: NAME_COLUMN.slug,
  };
}
