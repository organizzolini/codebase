import { usePaintTagRoots } from "../use-paint-tag-roots/use-paint-tag-roots";

import type { EventFilterOption } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LevelPainter,
  PaintContext,
  TagNode,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";
import type { UsePaintTagsResult } from "./use-paint-tags.types";

// 🧩 Hook

/**
 * Gives the paint tags functions.
 */
export function usePaintTags(): UsePaintTagsResult {
  // 🪝 Hooks
  const { paintNode } = usePaintTagRoots();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives each tag a level colors a palette color, and the tags beneath it near that one.
   */
  function paintTags(
    level: EventGroupLevelInput,
    field: EventGroupField,
    paint: Readonly<{
      offset: number;
      readDepth: UseTagOptionResult["readDepth"];
    }>,
  ): LevelPainter {
    const { offset, readDepth } = paint;
    const depths: number[] = [];

    for (const option of field.options) {
      depths.push(readDepth(option));
    }

    const roots = buildTagTree(field.options, depths);
    const tops = pickTops(level, { depths, field, roots });

    const context: PaintContext = {
      colors: new Map(),
      legend: [],
      offset,
      tops,
      used: 0,
    };
    for (const [index, root] of roots.entries()) {
      paintNode(context, {
        depth: 0,
        index,
        node: root,
        parent: undefined,
        siblings: roots.length,
      });
    }

    return {
      colorOf: (event) => {
        let best: undefined | { color: string; depth: number };

        for (const tag of event.tags) {
          const found = context.colors.get(tag.id);

          if (found !== undefined && found.depth > (best?.depth ?? -1)) {
            best = found;
          }
        }

        return best?.color ?? null;
      },
      legend: context.legend,
      tops: context.used,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintTags };
}

// 🔏 Private Functions

/**
 * Arranges the tags of a root as a tree, from their depth-first order and depths.
 */
function buildTagTree(
  options: readonly EventFilterOption[],
  depths: readonly number[],
): TagNode[] {
  const roots: TagNode[] = [];
  const stack: TagNode[] = [];

  for (const [index, option] of options.entries()) {
    const depth = Math.min(depths[index] ?? 0, stack.length);
    const node = { children: [], depth, id: option.value, label: option.label };
    const parent = stack[depth - 1];

    if (parent === undefined) {
      roots.push(node);
    } else {
      parent.children.push(node);
    }

    stack.length = depth;
    stack.push(node);
  }

  return roots;
}

/**
 * The ids of the tags directly beneath a tag.
 */
function findChildIds(nodes: readonly TagNode[], id: string): Set<string> {
  const ids = new Set<string>();

  for (const node of nodes) {
    for (const child of node.id === id ? node.children : []) {
      ids.add(child.id);
    }

    for (const found of findChildIds(node.children, id)) {
      ids.add(found);
    }
  }

  return ids;
}

/**
 * The tags a level gives a palette color: those it picks, else the children of its parent, else those at its depth.
 */
function pickTops(
  level: EventGroupLevelInput,
  tree: Readonly<{
    depths: readonly number[];
    field: EventGroupField;
    roots: readonly TagNode[];
  }>,
): Set<string> {
  if (
    level.tags !== undefined &&
    level.tags !== null &&
    level.tags.length > 0
  ) {
    return new Set(level.tags);
  }

  return level.parent === undefined || level.parent === null
    ? pickTopsAtDepth(level.depth ?? 1, tree)
    : findChildIds(tree.roots, level.parent);
}

/**
 * The tags a depth beneath the root holds.
 */
function pickTopsAtDepth(
  depth: number,
  tree: Readonly<{ depths: readonly number[]; field: EventGroupField }>,
): Set<string> {
  const tops = new Set<string>();

  for (const [index, option] of tree.field.options.entries()) {
    if (tree.depths[index] === depth - 1) {
      tops.add(option.value);
    }
  }

  return tops;
}
