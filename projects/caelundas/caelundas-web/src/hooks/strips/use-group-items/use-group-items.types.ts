import type { TagItemsMenu } from "../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type {
  DerivedEdge,
  EventGroupField,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupRowsResult } from "../use-group-rows/use-group-rows.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseGroupItemsDependencies {
  describeTagItems: UseGroupRowsResult["describeTagItems"];
  dropListedRows: UseGroupRowsResult["dropListedRows"];
  nestTagItems: UseGroupRowsResult["nestTagItems"];
  pickCandidates: UseGroupRowsResult["pickCandidates"];
  toFieldItem: UseGroupRowsResult["toFieldItem"];
  toTagItemRows: UseGroupRowsResult["toTagItemRows"];
}

/**
 * Builds the nested choices of the group menu.
 */
export interface UseGroupItemsResult {
  /**
   * The Tag row, with Start.
   */
  attachEdgeRows: (
    roots: readonly CascaderNode[],
    edges: Readonly<Record<DerivedEdge, CascaderNode[]>>,
  ) => CascaderNode[];
  /**
   * The nested choices: a Tag row of each tag root.
   */
  createGroupItems: (
    fields: readonly EventGroupField[],
    menu?: Readonly<TagItemsMenu>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
