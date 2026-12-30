import { readGroupBatch } from "../../../../group-pages-api.utilities";
import { TOP_FACET } from "../use-group-facet-store/calendar-group-tree.constants";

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
 * Reads every facet beneath some parents, and says which groups that opened.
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
 * Reads groups beneath each parent, opening `depth` facets, each facet's together.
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
  let facets = Array.from(
    parents.length === 0 ? [TOP_FACET] : parents,
    (parent) => ({ page: page.page, parent }),
  );

  for (
    let left = options.depth;
    left > 0 && facets.length + leaves.size > 0;
    left -= 1
  ) {
    const answered = await readGroupBatch(client, read, {
      events: Array.from(leaves.keys(), (parent) => ({ page: 1, parent })),
      facets,
      signal,
    });

    for (const { parent, read: opened } of answered.events) {
      const leaf = leaves.get(parent);

      if (leaf) leaf.events = opened;
    }

    pages.push(...answered.facets);
    facets = [];
    leaves = new Map();

    for (const node of answered.facets.flatMap(({ nodes }) => nodes)) {
      if (node.hasChildren) facets.push({ page: 1, parent: node.id });
      else leaves.set(node.id, node);
    }
  }

  return pages;
}

/** The ids of groups a read opened: those that arrived with their next facet or events. */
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

  opened.delete(TOP_FACET);

  return [...opened];
}
