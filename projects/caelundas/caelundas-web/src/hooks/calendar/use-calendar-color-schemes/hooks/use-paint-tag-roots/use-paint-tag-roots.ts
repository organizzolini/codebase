import { COLOR_PALETTE } from "../../../../../components/calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";
import { TAG_FIELD_PREFIX } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { useCalendarColorDerive } from "../../../use-calendar-color-derive/use-calendar-color-derive";

import type {
  ColorLegendEntry,
  LevelPainter,
  PaintContext,
  PaintStep,
  TagNode,
} from "../../../../../components/calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterOption } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";
import type { UsePaintTagRootsResult } from "./use-paint-tag-roots.types";

// 🧩 Hook

/**
 * Assigns palette colors, not drawing: each tag root a group level holds whole, such as Body or Sign, takes one color and its tags tint near it. A root is the top tag of a tag field.
 */
export function usePaintTagRoots(): UsePaintTagRootsResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useCalendarColorDerive();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives each tag root a palette color, its tags near it; an event takes its first root's. Only the roots' level paints.
   */
  function paintTagRoots(
    fields: readonly EventGroupField[],
    level: EventGroupLevelInput,
    paint: Readonly<{
      offset: number;
      readDepth: UseTagOptionResult["readDepth"];
    }>,
  ): LevelPainter {
    const legend: ColorLegendEntry[] = [];
    const painted: PaintContext["colors"][] = [];

    // Loops rather than mapping callbacks keep the call stacks shallow.
    for (const field of fields) {
      if (level.depth === undefined && field.id.startsWith(TAG_FIELD_PREFIX)) {
        const color = pickColor(paint.offset + painted.length);
        const rootId = field.id.slice(TAG_FIELD_PREFIX.length);
        const depths: number[] = [];

        for (const option of field.options) {
          depths.push(paint.readDepth(option));
        }

        const tree = buildTagTree(field.options, depths);
        const context: PaintContext = {
          colors: new Map([[rootId, { color, depth: -1 }]]),
          legend,
          offset: paint.offset,
          tops: new Set(),
          used: 0,
        };

        legend.push({ color, depth: 0, key: rootId, label: field.label });

        for (const [index, node] of tree.entries()) {
          paintNode(context, {
            depth: 1,
            index,
            node,
            parent: color,
            siblings: tree.length,
          });
        }

        painted.push(context.colors);
      }
    }

    return {
      colorOf: (event) => findRootColor(painted, event),
      legend,
      tops: painted.length,
    };
  }

  /**
   * Colors a tag, and the tags beneath it from its color, recording each.
   */
  function paintNode(context: PaintContext, step: PaintStep): void {
    const { node, parent } = step;
    let color: string | undefined;

    if (context.tops.has(node.id)) {
      color = String(
        COLOR_PALETTE[(context.offset + context.used) % COLOR_PALETTE.length],
      );
      context.used += 1;
    } else if (parent !== undefined) {
      color = deriveChildColor(readOklch(parent), {
        depth: step.depth,
        index: step.index,
        siblingCount: step.siblings,
      });
    }

    if (color !== undefined) {
      context.colors.set(node.id, { color, depth: node.depth });
      context.legend.push({
        color,
        depth: step.depth,
        key: node.id,
        label: node.label,
      });
    }

    for (const [index, child] of node.children.entries()) {
      paintNode(context, {
        depth: color === undefined ? 0 : step.depth + 1,
        index,
        node: child,
        parent: color,
        siblings: node.children.length,
      });
    }
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintNode, paintTagRoots };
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
 * The color of the first root an event has a tag of, from its deepest tag there.
 */
function findRootColor(
  painted: readonly PaintContext["colors"][],
  event: CalendarEventRecord,
): null | string {
  for (const colors of painted) {
    let best: undefined | { color: string; depth: number };

    for (const tag of event.tags) {
      const found = colors.get(tag.id);

      if (found !== undefined && found.depth > (best?.depth ?? -2)) {
        best = found;
      }
    }

    if (best !== undefined) {
      return best.color;
    }
  }

  return null;
}

/**
 * The color at a position in the palette, which starts over after its last.
 */
function pickColor(position: number): string {
  return String(COLOR_PALETTE[position % COLOR_PALETTE.length]);
}
