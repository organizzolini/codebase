import type {
  OfferedValue,
  TagMenuFlag,
} from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagItemRow } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The leaves that build the Group menu's rows.
 */
export interface UseGroupStripItemsResult {
  /**
   * What each offered tag says beneath its name.
   */
  describeTagItems: (offered: readonly OfferedValue[]) => string[];
  /**
   * Drops a repeated tag's rows when a menu lists each once.
   */
  dropListedRows: (
    rows: readonly TagItemRow[],
    leaves: boolean,
  ) => TagItemRow[];
  /**
   * Whether a row can be ticked.
   */
  isOfferedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Whether a row is a pick.
   */
  isPickedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Nests rows depth first under each parent.
   */
  nestTagItems: (rows: readonly TagItemRow[]) => CascaderNode[];
  /**
   * Nests Element, Modality and Polarity inside Zodiac.
   */
  nestZodiacNodes: (nodes: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The tags a menu may list.
   */
  pickCandidates: (
    values: readonly FacetValueFieldsFragment[],
    leaves: boolean,
  ) => FacetValueFieldsFragment[];
  /**
   * One tag root's row, with its tags beneath.
   */
  toFieldItem: (
    field: EventGroupField,
    children: readonly CascaderNode[],
    flag: TagMenuFlag,
  ) => CascaderNode | undefined;
  /**
   * The list's values for ticked ids.
   */
  toRowValues: (
    ids: readonly string[],
    fields: readonly Readonly<{
      values: readonly FacetValueFieldsFragment[];
    }>[],
  ) => string[];
  /**
   * The tag ids a click leaves ticked.
   */
  toTaggedIds: (
    next: readonly string[],
    previous: readonly string[],
  ) => string[];
  /**
   * The tag id a row's value holds.
   */
  toTagId: (value: string) => string;
  /**
   * Each offered tag as a row at its depth.
   */
  toTagItemRows: (
    offered: readonly OfferedValue[],
    descriptions: readonly string[],
    shared: boolean,
  ) => TagItemRow[];
}
