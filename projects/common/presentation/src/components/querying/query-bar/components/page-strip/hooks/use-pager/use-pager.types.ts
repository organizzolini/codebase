import type { QueryPagerProperties } from "../../../../../query-pager/query-pager";
import type { AnyCatalogStripProperties } from "../../../../query-bar.types";

// 🏷️ Types

/** The query's pager. */
export interface UsePagerResult {
  toPager: ({
    catalog,
    onChange,
    total,
    value,
  }: Readonly<
    AnyCatalogStripProperties & { total?: number | undefined }
  >) => Omit<QueryPagerProperties, "className">;
}
