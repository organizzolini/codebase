import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type { ValuedAttribute } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { ExportFormat } from "./hooks/use-events-export/hooks/use-event-files/use-event-files.types";
import type { QueryMenuNode, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** How the last export went, or how far this one is. */
export type ExportProgress =
  | { done: number; format: ExportFormat; kind: "running"; total: number }
  | { format: ExportFormat; kind: "empty" | "failed" }
  | { kind: "idle" };

/** What the export reads its events by. */
export interface UseExportRowsProperties {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  /** Whether the attributes, and so the filters, are still to be read. */
  isUnread: boolean;
  layout: LayoutName;
  /** What the link holds now. */
  value: QueryState;
  valuedAttributes: readonly ValuedAttribute[];
}

/** The export's row of the Settings strip. */
export interface UseExportRowsResult {
  /** The row and its formats, drawn between the catalog's rows and the sky's. */
  items: readonly QueryMenuNode[];
}
