import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Offers, labels and resolves the groupings the group strip picks.
 */
export interface UseGroupStripResult {
  /**
   * The row above the tag roots: the tags as a whole.
   */
  createTagParent: (roots: CascaderNode[]) => CascaderNode;
  /**
   * What a chip's menu offers a run's levels: collapse or expand.
   */
  getCollapseHandlers: (
    view: CalendarViewName,
    levels: readonly number[],
  ) => {
    onCollapseAll: (() => void) | undefined;
    onExpandAll: (() => void) | undefined;
  };
  /**
   * What the strip says where the first group only colors.
   */
  getGroupHint: (view: CalendarViewName) => string | undefined;
  /**
   * Whether a view has groups of rows to open and close.
   */
  hasGroupRows: (view: CalendarViewName) => boolean;
  /**
   * The name a level's chip shows: its field's label.
   */
  labelGroupLevel: (
    level: EventGroupLevel,
    fields: readonly EventGroupField[],
  ) => string;
  /**
   * What tells one level from another: its field and parent.
   */
  levelKey: (level: EventGroupLevel) => string;
  /**
   * The grouping the ticked values mean: kept levels keep their place.
   */
  toGrouping: (
    value: readonly string[],
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
  ) => EventGroupLevel[];
  /**
   * The grouping a list click means: the levels ticked, none, the default.
   */
  toGroupingChange: (
    next: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevel[];
    }>,
  ) => EventGroupLevel[];
  /**
   * The values ticked for a grouping: each picked tag.
   */
  toGroupValue: (
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
    isDefaultGrouping?: boolean,
  ) => string[];
  /**
   * The levels the ticked values ask for, by key.
   */
  wantLevels: (
    value: readonly string[],
    fields: readonly EventGroupField[],
  ) => Map<string, EventGroupLevel>;
  // TODO: Declare what the hook returns.
}
