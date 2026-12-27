import type {
  LoadedGroup,
  PendingContents,
} from "../../../../../../../calendar-frame/events-api.types";
import type { UsePendingContentsResult } from "./use-pending-contents.types";

// 🧩 Hook

/**
 * Says what an open group still waits for.
 */
export function usePendingContents(): UsePendingContentsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getPendingContents };
}

// 🔏 Private Functions

/**
 * What an open group still waits for, or null when it is closed, failed, or has what it needs read.
 */
function getPendingContents(
  group: Pick<LoadedGroup, "children" | "events" | "hasChildren" | "id">,
  view: Readonly<{
    count: number;
    failed: ReadonlySet<string>;
    isOpen: boolean;
  }>,
): null | PendingContents {
  if (!view.isOpen || view.failed.has(group.id)) {
    return null;
  }

  if (group.hasChildren) {
    return group.children === null ? { kind: "groups" } : null;
  }

  return group.events === null && view.count > 0 ? { kind: "events" } : null;
}
