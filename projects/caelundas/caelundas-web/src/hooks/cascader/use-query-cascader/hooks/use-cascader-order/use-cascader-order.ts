import { useMemo } from "react";

import type { UseCascaderOrderResult } from "./use-cascader-order.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toRadioItems, toRows, toExpansion, listPostOrder.
 */
export function useCascaderOrder(): UseCascaderOrderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The rows marked to draw round radios, every branch beneath them too.
     */
    const toRadioItems = (items: readonly CascaderNode[]): CascaderNode[] => {
      const marked: CascaderNode[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const item of items) {
        marked.push({
          ...item,
          ...(item.children === undefined
            ? {}
            : { children: toRadioItems(item.children) }),
          radio: true,
        });
      }

      return marked;
    };
    /**
     * The rows a list draws: the items.
     */
    const toRows = (
      items: readonly CascaderNode[],
      radio: boolean | undefined,
    ): CascaderNode[] => {
      return radio === true ? toRadioItems(items) : [...items];
    };
    /**
     * The cascader's expansion props, leaving out the ones not given.
     */
    const toExpansion = (
      defaultExpanded: readonly string[] | undefined,
      expanded: readonly string[] | undefined,
      onExpandedChange: ((expanded: string[]) => void) | undefined,
    ): {
      defaultExpanded?: string[];
      expanded?: string[];
      onExpandedChange?: (expanded: string[]) => void;
    } => {
      return {
        ...(defaultExpanded === undefined
          ? {}
          : { defaultExpanded: [...defaultExpanded] }),
        ...(expanded === undefined ? {} : { expanded: [...expanded] }),
        ...(onExpandedChange === undefined ? {} : { onExpandedChange }),
      };
    };
    /**
     * Every node of the trees, each after the nodes beneath it.
     */
    const listPostOrder = (items: readonly CascaderNode[]): CascaderNode[] => {
      const ordered: CascaderNode[] = [];
      const stack = items
        .map((node) => ({ node, visited: false }))
        .toReversed();

      for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
        const children = entry.node.children ?? [];

        if (entry.visited || children.length === 0) {
          ordered.push(entry.node);
        } else {
          stack.push({ node: entry.node, visited: true });

          for (const child of children.toReversed()) {
            stack.push({ node: child, visited: false });
          }
        }
      }

      return ordered;
    };

    return { listPostOrder, toExpansion, toRadioItems, toRows };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
