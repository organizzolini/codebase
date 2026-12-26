import type { AttributeNode } from "../../attributes.types";
import type { EventTimeRow } from "./attribute-rows.types";

// 🌎 Public Functions

/**
 * One edge of each event, a column of it rather than a stored attribute, which the constants build at module load.
 */
export function toTimeRow(
  periods: readonly (readonly [period: string, stepName: string])[],
  {
    icon,
    name,
    note,
    prefix,
    slug,
  }: Pick<AttributeNode, "name" | "slug"> & {
    icon: string;
    note: string;
    prefix: string;
  },
): EventTimeRow {
  return {
    groupingSteps: periods.map(([period, stepName]) => ({
      name: stepName,
      slug: `${prefix}${period}`,
    })),
    node: {
      heading: "root-event",
      icon,
      id: slug,
      isDefaultGroup: false,
      isFilterable: false,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      key: slug,
      label: name,
      name,
      note,
      rank: 0,
      section: "Event",
      slug,
    },
  };
}

// 🔏 Private Functions
