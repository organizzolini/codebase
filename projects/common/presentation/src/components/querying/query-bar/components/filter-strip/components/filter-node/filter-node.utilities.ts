import { nameOf } from "../../../../query-bar.utilities";
import { addNode, toNode } from "../../filter-tree.utilities";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryFilterNode,
  QueryRangeBounds,
} from "../../../../query-bar.types";
import type { FilterSite } from "../../filter-strip.types";

// 🌎 Public Functions

/** A filter's facet, named by its catalog entry when it has one. */
export function toFilterFacet(
  filter: string,
  site: FilterSite,
): QueryFacetModel {
  const [group = "", slug = ""] = filter.split("/");
  const name =
    site.context.catalog.groups
      .find((entry) => entry.slug === group)
      ?.filters?.find((entry) => entry.slug === slug)?.name ?? filter;

  return {
    key: "node",
    label: name,
    segments: [...toNegate(site), toRemove(site)],
  };
}

/** An AND or OR group's facet, which switches it, and whose add button opens the menu. */
export function toGroupFacet(
  node: { and: QueryFilterNode[] } | { or: QueryFilterNode[] },
  site: FilterSite,
): QueryFacetModel {
  const { context, path } = site;
  const isAnd = "and" in node;

  return {
    key: "node",
    label: isAnd ? "AND" : "OR",
    onPress: () => {
      context.edit(path, (found) => {
        if ("and" in found) {
          return { or: found.and };
        }

        return "or" in found ? { and: found.or } : found;
      });
    },
    segments: [
      {
        key: "add",
        label: "+",
        menu: {
          ...context.menu,
          onValueChange: (values) => {
            const added = toNode(values[0] ?? "");

            if (added !== undefined) {
              context.edit(path, (found) => addNode(found, added));
            }
          },
        },
        title: "Add to group",
      },
      ...toNegate(site),
      toRemove(site),
    ],
    title: `Switch to ${isAnd ? "OR" : "AND"}`,
  };
}

/** A NOT's facet, which unwraps it. */
export function toNotFacet(site: FilterSite): QueryFacetModel {
  const { context, path } = site;

  return {
    key: "node",
    label: "NOT",
    onPress: () => {
      context.edit(path, (found) => ("not" in found ? found.not : found));
    },
    segments: [toRemove(site)],
    title: "Unwrap NOT",
  };
}

/** A range's facet, named by its field; its bounds are the inputs beside it. */
export function toRangeFacet(
  range: QueryRangeBounds & { field: string },
  site: FilterSite,
): QueryFacetModel {
  return {
    key: "node",
    label: nameOf(site.context.catalog.fields, range.field),
    segments: [...toNegate(site), toRemove(site)],
  };
}

// 🔏 Private Functions

/** The segment that wraps the node in a NOT; a root and a NOT's child have none. */
function toNegate({
  context,
  parentIsNot,
  path,
}: FilterSite): QueryFacetModel[] {
  return parentIsNot || path.length === 0
    ? []
    : [
        {
          key: "not",
          label: "NOT",
          onPress: () => {
            context.edit(path, (found) => ({ not: found }));
          },
          title: "Negate",
        },
      ];
}

/** The segment that removes the node. */
function toRemove({ context, path }: FilterSite): QueryFacetModel {
  return {
    key: "remove",
    label: "×",
    onPress: () => {
      context.edit(path, () => {});
    },
    title: "Remove",
  };
}
