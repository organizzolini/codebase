import type { Dispatch } from "react";

// 🏷️ Types
/**
 * An Expand all: its levels and a serial.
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
      /**
       * Where the group opens, as `toPlace` names it; everywhere when absent.
       */
      place?: string | undefined;
      type: "toggle";
    }
  | {
      /**
       * Whether only places with no choice of their own change.
       */
      isFilling?: boolean | undefined;
      isOpen: boolean;
      places: readonly string[];
      type: "place";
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
      groupIds: readonly string[];
      groupLevels: readonly number[];
      type: "register";
    }
  | {
      groupIds: readonly string[];
      groupLevels: readonly number[];
      type: "reset";
    }
  | { ids: readonly string[]; type: "prune" };

/**
 * What the toolbar and layouts share: open groups.
 */
export interface LayoutGroupsState {
  /**
   * The groups whose contents show, everywhere or in one place (see `toPlace`).
   */
  expanded: ReadonlySet<string>;
  /**
   * The last Expand all asked for; each ask has another serial.
   */
  expansion: ExpansionRequest | null;
  groupIds: readonly string[];
  /**
   * The level of each group id, in the ids' order.
   */
  groupLevels: readonly number[];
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
   * Which groups are open, with what to do to them; one object until the state changes.
   */
  groups: LayoutGroupsValue;
}
