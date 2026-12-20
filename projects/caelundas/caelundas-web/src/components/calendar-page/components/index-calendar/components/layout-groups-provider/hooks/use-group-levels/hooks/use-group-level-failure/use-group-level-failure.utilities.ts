import type {
  FailedRead,
  GroupLevelRetries,
} from "./use-group-level-failure.types";

// 🌎 Public Functions

/**
 * Asks again the read that failed, of the kind it was.
 */
export function askAgain(
  read: FailedRead,
  parents: readonly string[],
  reads: GroupLevelRetries,
): void {
  if (read.kind === "open") {
    const eventSet = new Set(read.events);
    const openEvents: string[] = [];
    const openParents: string[] = [];

    for (const id of parents) {
      (eventSet.has(id) ? openEvents : openParents).push(id);
    }

    void reads.readOpen({ events: openEvents, parents: openParents });

    return;
  }

  if (read.kind === "levels") {
    void reads.readParents(parents, read.depth, read.page);

    return;
  }

  for (const parent of parents) {
    void (read.kind === "page"
      ? reads.loadMore(parent)
      : reads.loadMoreEvents(parent));
  }
}

// 🔏 Private Functions
