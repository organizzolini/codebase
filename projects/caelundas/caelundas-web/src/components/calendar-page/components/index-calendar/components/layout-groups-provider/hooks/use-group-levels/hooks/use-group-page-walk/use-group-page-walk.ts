import { readGroupBatch } from "../../../../group-pages-api.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";

import type {
  GroupNodeRead,
  GroupPageRead,
  GroupPagesOptions,
  OpenGroupCallQuery,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseGroupPageWalkResult } from "./use-group-page-walk.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Reads every level beneath some parents, and says which groups that opened.
 */
export function useGroupPageWalk(): UseGroupPageWalkResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findGroupPages, readOpened };
}

// 🔏 Private Functions

/**
 * Reads groups beneath each parent, opening `depth` levels, each level's together.
 */
async function findGroupPages(
  client: QueryClient,
  query: OpenGroupCallQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  const { extras, page, parents, signal } = options;
  const read = { ...query, extras, page: page.page, pageSize: page.size };
  const pages: GroupPageRead[] = [];
  let leaves = new Map<string, GroupNodeRead>();
  let levels = Array.from(
    parents.length === 0 ? [TOP_LEVEL] : parents,
    (parent) => ({ page: page.page, parent }),
  );

  for (
    let left = options.depth;
    left > 0 && levels.length + leaves.size > 0;
    left -= 1
  ) {
    const answered = await readGroupBatch(client, read, {
      events: Array.from(leaves.keys(), (parent) => ({ page: 1, parent })),
      levels,
      signal,
    });

    for (const { parent, read: opened } of answered.events) {
      const leaf = leaves.get(parent);

      if (leaf) leaf.events = opened;
    }

    pages.push(...answered.levels);
    levels = [];
    leaves = new Map();

    for (const node of answered.levels.flatMap(({ nodes }) => nodes)) {
      if (node.hasChildren) levels.push({ page: 1, parent: node.id });
      else leaves.set(node.id, node);
    }
  }

  return pages;
}

/** The ids of groups a read opened: those that arrived with their next level or events. */
function readOpened(pages: readonly GroupPageRead[]): string[] {
  const opened = new Set<string>();

  for (const read of pages) {
    opened.add(read.parent);

    for (const node of read.nodes) {
      if (node.events !== null) {
        opened.add(node.id);
      }
    }
  }

  opened.delete(TOP_LEVEL);

  return [...opened];
}
