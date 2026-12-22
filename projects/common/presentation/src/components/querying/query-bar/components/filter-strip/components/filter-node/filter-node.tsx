import { QueryFacet } from "../../../../../query-strip/components/query-facet/query-facet";
import { listChildren } from "../../filter-tree.utilities";
import { RangeInputs } from "../range-inputs/range-inputs";

import {
  toFilterFacet,
  toGroupFacet,
  toNotFacet,
  toRangeFacet,
} from "./filter-node.utilities";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type { QueryFilterNode } from "../../../../query-bar.types";
import type { FilterSite } from "../../filter-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The node to draw, and where it sits in the tree. */
export interface FilterNodeProperties {
  node: QueryFilterNode;
  site: FilterSite;
}

// 🧩 Component

/**
 * Renders a node of the filter tree as a facet, with its children's nested beneath.
 */
export function FilterNode(
  properties: Readonly<FilterNodeProperties>,
): ReactNode {
  const { node, site } = properties;
  const { context, path } = site;

  // 🏗 Setup
  const children = listChildren(node);
  let content: ReactNode;
  let facet: QueryFacetModel;

  if ("not" in node) {
    facet = toNotFacet(site);
  } else if ("filter" in node) {
    facet = toFilterFacet(node.filter, site);
  } else if ("range" in node) {
    const { field, ...bounds } = node.range;

    facet = toRangeFacet(node.range, site);
    content = (
      <RangeInputs
        bounds={bounds}
        name={facet.label}
        onChange={(next) => {
          context.edit(path, () => ({ range: { field, ...next } }));
        }}
      />
    );
  } else {
    facet = toGroupFacet(node, site);
  }

  // 🎨 Markup
  return (
    <QueryFacet facet={{ ...facet, content }}>
      {children.length === 0
        ? undefined
        : children.map((child, index) => (
            <FilterNode
              key={index}
              node={child}
              site={{
                context,
                parentIsNot: "not" in node,
                path: [...path, index],
              }}
            />
          ))}
    </QueryFacet>
  );
}
