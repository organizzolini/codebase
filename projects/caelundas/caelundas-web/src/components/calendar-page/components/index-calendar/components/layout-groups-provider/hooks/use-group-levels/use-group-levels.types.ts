import type {
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsStore,
  GroupTree,
} from "./hooks/use-group-level-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * What a read of the API gives.
 */
export interface GroupLevelReaders {
  /** Reads one page of a group's events, the first unless told, and keeps it. */
  readEvents: (parent: string, page?: number) => Promise<void>;
  /** Reads the groups beneath parents, the top level for none, keeps the pages and drops the open ids they no longer hold. */
  readLevels: (
    options: Readonly<{ depth: number; page: number; parents: string[] }>,
  ) => Promise<GroupPageRead[]>;
  /** Batches missing open parents and leaf event groups in one `calendarEvents` request. */
  readOpen: (
    options: Readonly<{
      events: readonly string[];
      parents: readonly string[];
    }>,
  ) => Promise<void>;
}

/**
 * What readers need of the latest render, kept in a ref.
 */
export interface GroupLevelsLatest {
  /** Names the tree drawn, so a read of a tree left is told apart. */
  key: string;
  onOpenChange: ((open: string[]) => void) | undefined;
  open: string[];
  store: GroupLevelsStore;
  /** The tree the load read; none for a layout it read none for. */
  tree: GroupTree | null;
}

/**
 * What the hook keeps: a store, and its starting tree.
 */
export interface KeptStore {
  /** Counts the trees the hook has started from, which tells one tree from another of the same query. */
  serial: number;
  store: GroupLevelsStore;
  tree: GroupTree | null;
}

/**
 * What an open group awaits, and placeholders standing in for it.
 */
export interface PendingContents {
  count: number;
  kind: "events" | "groups";
}

/**
 * What the open groups' state needs of a group a layout draws.
 */
export interface RegisteredGroup {
  children: null | readonly RegisteredGroup[];
  id: string;
  level: number;
}

/**
 * The load's tree, levels read since, and actions to read more.
 */
export interface UseGroupLevelsResult {
  /** The error of the last read that failed, cleared when the tree changes. */
  error: Error | null;
  /** Reads every level beneath a parent at once; resolves to opened ids. */
  expandAll: (parent: string, depth: number) => Promise<string[]>;
  /** The parents whose last read failed and is not being retried; cleared when the tree changes. */
  failed: ReadonlySet<string>;
  /** The top level with the levels loaded beneath it; null without a tree. */
  groups: LoadedGroup[] | null;
  /** Reads the next page of the groups beneath a parent, the empty id for the top. */
  loadMore: (parent: string) => Promise<void>;
  /** Reads the next page of a group's events and appends it to the ones kept. */
  loadMoreEvents: (parent: string) => Promise<void>;
  /** Where each loaded level sits among its pages, by its parent's id: the empty id is the top level. */
  pages: ReadonlyMap<string, PageData>;
  /** Reads again what failed for the parents still open in the latest render, and names them. */
  retry: () => string[];
}
