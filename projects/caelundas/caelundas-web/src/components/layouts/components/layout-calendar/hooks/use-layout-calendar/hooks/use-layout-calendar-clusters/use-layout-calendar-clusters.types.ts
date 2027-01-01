import type {
  CalendarEventRecord,
  FacetsGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarGroupReference } from "../../../../../../hooks/use-pill/calendar-groups.types";
import type { CalendarGroupsValue } from "../../../../layout-calendar.types";
import type { UseClusterInputOptions } from "./hooks/use-cluster-input/use-cluster-input.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🏷️ Types

/**
 * The events a layout draws, and how it merges them.
 */
export interface UseLayoutCalendarClustersProperties {
  /**
   * Prebuilt attribute hierarchy for client group key derivation.
   */
  attributes?: AttributeIndex | undefined;
  /**
   * The most events side by side before they merge; none when nothing is merged, as where the groups divide the days.
   */
  crowdingLimit: number | undefined;
  /**
   * The first and last day drawn, as `YYYY-MM-DD`.
   */
  days: readonly [string, string];
  events: readonly CalendarEventRecord[];
  /**
   * The groups' colors by attribute, which clusters are drawn in.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The grouping whose first facet names the groups clusters are of.
   */
  grouping: FacetsGrouping;
  /**
   * Whether the layout draws its days by the hour; if not, no event is marked or merged.
   */
  isHours: boolean;
  /**
   * The open groups the calendar shares, what toggles one, and the tree ordering groups.
   */
  opening: Pick<CalendarGroupsValue, "expanded" | "toggle"> &
    Pick<UseClusterInputOptions, "groups">;
  timeZone: string;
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
