import type { GroupRun } from "../../../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupTagsResult } from "../../../../../use-event-groups/hooks/use-group-tags/use-group-tags.types";
import type { UseRunNodesResult } from "../use-run-nodes/use-run-nodes.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What useRunText needs from the hooks beside it.
 */
export interface UseRunTextProperties {
  collectRunTags: UseRunNodesResult["collectRunTags"];
  findRunNodes: UseRunNodesResult["findRunNodes"];
  summarizeTags: UseGroupTagsResult["summarizeTags"];
}

/**
 * Writes a run's tooltip path and icon.
 */
export interface UseRunTextResult {
  /**
   * The symbol leading a run's chip.
   */
  iconGroupRun: (
    run: GroupRun,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * A run's whole name for its tooltip: its field's label.
   */
  pathGroupRun: (run: GroupRun, fields: readonly EventGroupField[]) => string;
  // TODO: Declare what the hook returns.
}
