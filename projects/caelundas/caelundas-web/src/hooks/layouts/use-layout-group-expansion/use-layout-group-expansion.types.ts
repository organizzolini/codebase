import type { Dispatch } from "react";

// 🏷️ Types
/**
 * An Expand all, by the levels it opens and a serial that tells one ask from the next.
 */
export interface ExpansionRequest {
  levels: readonly number[];
  serial: number;
}

/**
 * Every change to the shared state.
 */
export type LayoutGroupsAction =
  | {
      /**
       * The open groups to toggle on, when a layout shows fewer than the state holds.
       */
      base?: ReadonlySet<string> | undefined;
      id: string;
      /**
       * The group's name, kept while it is open, so the Group strip can list it.
       */
      picked?: PickedGroup | undefined;
      type: "toggle";
    }
  | {
      base?: ReadonlySet<string> | undefined;
      /**
       * The groups to open, the one picked last.
       */
      ids: readonly string[];
      /**
       * Named for the Group strip when a click opened them; absent when a read did.
       */
      picked?: PickedGroup | undefined;
      type: "open";
    }
  | {
      base?: ReadonlySet<string> | undefined;
      levels: readonly number[];
      type: "collapse-all";
    }
  | {
      base?: ReadonlySet<string> | undefined;
      levels: readonly number[];
      type: "expand-all";
    }
  | {
      firstPath: readonly string[];
      groupIds: readonly string[];
      groupLevels: readonly number[];
      type: "register";
    }
  | {
      firstPath: readonly string[];
      groupIds: readonly string[];
      groupLevels: readonly number[];
      type: "reset";
    }
  | { ids: readonly string[]; type: "prune" }
  | { listId: string; shown: number; type: "more" };

/**
 * What the toolbar and layouts share: open groups and list loading.
 */
export interface LayoutGroupsState {
  /**
   * The groups whose contents show; the rest show only their headers.
   */
  expanded: ReadonlySet<string>;
  /**
   * The last Expand all asked for, which a layout that loads its groups as they open answers by reading the levels beneath; each ask is another serial.
   */
  expansion: ExpansionRequest | null;
  groupIds: readonly string[];
  /**
   * The level of each group id, in the ids' order.
   */
  groupLevels: readonly number[];
  /**
   * How far a list has been loaded by its own Show more row, by the list's id.
   */
  limits: ReadonlyMap<string, number>;
  /**
   * The groups opened by name, in the order they were, while they stay open.
   */
  picked: readonly PickedGroup[];
  /**
   * Every group any layout has registered since the data last changed, so a group seen once keeps its state across layouts.
   */
  seen: ReadonlySet<string>;
  /**
   * Whether anyone has opened or closed a group since the data last changed; until then `expanded` is the lazy default.
   */
  touched: boolean;
}

/**
 * What the toolbar and layouts share, and how to change it.
 */
export interface LayoutGroupsValue {
  /**
   * Whether a group at the levels is open, so there is something to close.
   */
  canCollapse: (
    levels: readonly number[],
    base?: ReadonlySet<string>,
  ) => boolean;
  /**
   * Whether a group at the levels is closed, so there is something to open.
   */
  canExpand: (levels: readonly number[], base?: ReadonlySet<string>) => boolean;
  collapseAll: (levels: readonly number[], base?: ReadonlySet<string>) => void;
  dispatch: Dispatch<LayoutGroupsAction>;
  expandAll: (levels: readonly number[], base?: ReadonlySet<string>) => void;
  /**
   * False when no provider holds the state: the layout keeps its own.
   */
  provided: boolean;
  state: LayoutGroupsState;
}

/**
 * A group opened by clicking it, named for the Group strip.
 */
export interface PickedGroup {
  color: string | undefined;
  id: string;
  label: string;
}

/**
 * What every layout shares of its groups.
 */
export interface UseLayoutGroupExpansionResult {
  /**
   * Which groups are open and how far each list has loaded, with what to do to them; one object until the state changes.
   */
  groups: LayoutGroupsValue;
}
