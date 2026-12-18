import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventGroupField,
  TagTree,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { CalendarGroupReference } from "../../../../../../hooks/use-pill/calendar-groups.types";
import type { ClusterTuning } from "./calendar-clusters.types";
import type { UseOpenBlocksProperties } from "./hooks/use-open-blocks/use-open-blocks.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🏷️ Types

/**
 * The events a layout draws, and how it merges them.
 */
export interface UseLayoutCalendarClustersProperties {
  anchor: Date;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The groups' colors by tag, which clusters are drawn in.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The grouping whose first level names the groups clusters are of.
   */
  grouping: readonly EventGroupLevelInput[];
  layout: LayoutName;
  /**
   * The open groups the calendar shares, and what toggles one in a place.
   */
  opening: UseOpenBlocksProperties["opening"];
  /**
   * Prebuilt tag hierarchy for client group key derivation.
   */
  tags?: TagTree | undefined;
  timeZone: string;
  /**
   * How close, and how many, events merge; none when the layout merges nothing, as the month does.
   */
  tuning: ClusterTuning | undefined;
}

/**
 * What the hour layouts draw, and what stands behind each cluster.
 */
export interface UseLayoutCalendarClustersResult {
  events: CalendarEventRecord[];
  /**
   * The ids of the clusters open, whose events are drawn beside them.
   */
  expanded: ReadonlySet<string>;
  /**
   * The group each cluster is of, by the cluster's id.
   */
  groups: ReadonlyMap<string, CalendarGroupReference>;
  handleEventClick: (occurrence: EventCalendarOccurrence) => void;
  /**
   * The events behind each cluster, by the cluster's id.
   */
  members: ReadonlyMap<string, readonly CalendarEventRecord[]>;
  /**
   * The long event each start or end block stands for, by the block's id.
   */
  origins: ReadonlyMap<string, CalendarEventRecord>;
}
