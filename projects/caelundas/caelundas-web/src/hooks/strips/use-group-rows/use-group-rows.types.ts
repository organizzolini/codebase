import type {
  EventFacetValue,
  OfferedValue,
  TagMenuFlag,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagItemRow } from "../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Describes, nests and picks the rows of the group menu.
 */
export interface UseGroupRowsResult {
  /**
   * What each offered tag says beneath its name: its note, event count.
   */
  describeTagItems: (offered: readonly OfferedValue[]) => string[];
  /**
   * Drops a repeated tag and the rows beneath it when a menu.
   */
  dropListedRows: (
    rows: readonly TagItemRow[],
    leaves: boolean,
  ) => TagItemRow[];
  /**
   * Whether a row can be ticked: any but a folder.
   */
  isOfferedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Nests rows depth first under each parent, a Sign root's Element, Modality.
   */
  nestTagItems: (rows: readonly TagItemRow[]) => CascaderNode[];
  /**
   * The tags a menu may list: every one, or only those.
   */
  pickCandidates: (
    values: readonly EventFacetValue[],
    leaves: boolean,
  ) => EventFacetValue[];
  /**
   * One tag root's row: its tags beneath it.
   */
  toFieldItem: (
    field: EventGroupField,
    children: readonly CascaderNode[],
    flag: TagMenuFlag,
  ) => CascaderNode | undefined;
  /**
   * Each offered tag as a row at its depth.
   */
  toTagItemRows: (
    offered: readonly OfferedValue[],
    descriptions: readonly string[],
    shared: boolean,
  ) => TagItemRow[];
  // TODO: Declare what the hook returns.
}
