import { createElement } from "react";

import { TagIcon } from "../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TAG_PARENT } from "../../../../../../hooks/use-facet-tree/use-facet-tree.constants";
import { ROW_PATH_SEPARATOR } from "../../../../../../query-string.constants";

import { TAG_NODE_DATA } from "./use-filter-cascader.constants";

import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The row above the tag roots: the tags as a whole.
 */
export function createTagParent(roots: CascaderNode[]): CascaderNode {
  return {
    ...TAG_PARENT,
    children: roots,
    icon: createElement(TagIcon, { name: "tags" }),
  };
}

/**
 * Whether a row can be ticked: any but a folder, which only opens its tags.
 */
export function isOfferedRow(node: Readonly<CascaderNode>): boolean {
  return TAG_NODE_DATA.safeParse(node.data).data?.folder !== true;
}

/**
 * The tag ids a click leaves ticked, a tag under several parents being one tag.
 */
export function toTaggedIds(
  next: readonly string[],
  previous: readonly string[],
): string[] {
  const before = new Set<string>();
  const changed = new Set<string>();
  const ticked = new Set<string>();

  for (const value of previous) {
    before.add(toTagId(value));

    if (!next.includes(value)) {
      changed.add(toTagId(value));
    }
  }

  for (const value of next) {
    if (!before.has(toTagId(value)) || !changed.has(toTagId(value))) {
      ticked.add(toTagId(value));
    }
  }

  return [...ticked];
}

// 🔏 Private Functions

/**
 * The tag id a row's value holds.
 */
function toTagId(value: string): string {
  return value.split(ROW_PATH_SEPARATOR)[0] ?? value;
}
