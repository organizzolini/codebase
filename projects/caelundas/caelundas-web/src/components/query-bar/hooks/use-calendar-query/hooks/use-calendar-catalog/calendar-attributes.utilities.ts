/**
 * Utilities because the calendar route's loader calls them (`calendar-loader.utilities`), where no hook can run.
 */

import { expandLevels } from "@codebase/presentation";

import { getSelectedColumnIds } from "../../../../../calendar-frame/events-api.utilities";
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
import type { Attribute } from "@codebase/presentation";

// 🌎 Public Functions

/** The grouping's levels written out; none where nothing is left. */
export function expandGrouped(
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

    const steps: typeof row.groupingSteps = [];

    for (const step of row.groupingSteps) {
      if (isOfferedGroup(step.slug, layout)) steps.push(step);
    }

    attributes.push({
      ...toLayoutAttribute(row, { isValue, layout, shown, steps }),
      isSortable: isSortableOn(row, { isMetric, isTable, isValue, shown }),
    });
  }

  if (isTable) attributes.push(toNameColumn(shown));

  return attributes;
}

// 🔏 Private Functions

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

/** An attribute or value of a root's, with what the layout lets it do. */
function toLayoutAttribute(
  row: AttributeFieldsFragment,
  {
    isValue,
    layout,
    shown,
    steps,
  }: Readonly<{
    isValue: boolean;
    layout: LayoutName;
    shown: ReadonlySet<string>;
    /** The grouping steps the layout offers. */
    steps: AttributeFieldsFragment["groupingSteps"];
  }>,
): Attribute {
  const isTable = layout === "table";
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
