/**
 * Utilities because the calendar route's loader calls them (`calendar-loader.utilities`), where no hook can run.
 */

import { getSelectedColumnIds } from "../../../../../calendar-frame/events-api.utilities";
import { NAME_COLUMN, ROOT_PREFIX } from "../../../../query-string.constants";
import { isOfferedGroup } from "../../../use-group-query/event-group-layouts.utilities";
import {
  isMetricLayout,
  isPagedLayout,
} from "../../../use-layout-parameters/layout-names.utilities";

import type { AttributeFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type { LayoutContext } from "./use-calendar-catalog.types";
import type { Attribute } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The API's attributes as a layout offers them, with the table's name column.
 */
export function toLayoutAttributes(
  rows: readonly AttributeFieldsFragment[],
  { columns, layout = "calendar-month" }: LayoutContext,
): Attribute[] {
  const isPaged = isPagedLayout(layout);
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
      isSortable: isSortableOn(row, { isMetric, isPaged, isValue, shown }),
    });
  }

  if (isPaged) attributes.push(toNameColumn(shown));

  return attributes;
}

// 🔏 Private Functions

/** Whether it sorts: never by a value or on a metric layout, and on the table only by a column shown. */
function isSortableOn(
  { isSortable, slug }: AttributeFieldsFragment,
  {
    isMetric,
    isPaged,
    isValue,
    shown,
  }: Readonly<{
    isMetric: boolean;
    isPaged: boolean;
    isValue: boolean;
    shown: ReadonlySet<string>;
  }>,
): boolean {
  if (isValue || isMetric) return false;

  return isSortable && (!isPaged || shown.has(slug));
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
  const isPaged = isPagedLayout(layout);
  return {
    ...row,
    groupingSteps: steps,
    // A stepped one whose every step the layout refuses is no group.
    isGroupable:
      row.isGroupable && (row.groupingSteps.length === 0 || steps.length > 0),
    // A value is no column, but one the link selects is offered, to be named.
    isSelectable: isPaged && (isValue ? shown.has(row.slug) : row.isSelectable),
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
