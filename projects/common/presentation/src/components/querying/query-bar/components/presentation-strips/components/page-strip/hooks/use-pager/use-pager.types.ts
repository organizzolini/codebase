import type { QueryPagerProperties } from "../../../../../../../query-pager/query-pager";
import type { QueryBarStripProperties } from "../../../../../../query-bar.types";

// 🏷️ Types

/** The query's pager. */
export interface UsePagerResult {
  toPager: (
    options: Readonly<QueryBarStripProperties & { total?: number | undefined }>,
  ) => Omit<QueryPagerProperties, "className">;
}
