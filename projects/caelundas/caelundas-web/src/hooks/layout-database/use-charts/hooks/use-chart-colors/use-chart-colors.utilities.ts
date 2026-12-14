import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

// 🌎 Public Functions

/**
 * What a group colors, each with its place among its siblings: its subgroups, then the previews no subgroup has the id of.
 */
export function listColored(
  group: MetricGroup,
): { count: number; group: MetricGroup; index: number }[] {
  const children = group.children ?? [];
  const known = new Set(children.map((child) => child.id));
  const previews = (group.previews ?? []).filter(
    (preview) => !known.has(preview.id),
  );

  return [children, previews].flatMap((siblings) =>
    siblings.map((sibling, index) => ({
      count: siblings.length,
      group: sibling,
      index,
    })),
  );
}

// 🔏 Private Functions
