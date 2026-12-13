// 🏷️ Types

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { UrlSort } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";
import type { QueryParameters } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";

/**
 * How the link is cleaned of the tags a menu leaves out.
 */
export interface UseUnofferedTagsResult {
  /**
   * The columns without the unoffered ones, none for the defaults.
   */
  cleanColumns: (
    columns: readonly string[] | undefined,
    unoffered: ReadonlySet<string>,
  ) => readonly string[] | undefined;
  /**
   * The filter without the unoffered tags its rules pick.
   */
  cleanFilter: (
    filter: EventFilterQuery | undefined,
    unoffered: ReadonlySet<string>,
  ) => EventFilterQuery | undefined;
  /**
   * The grouping without the levels that name an unoffered tag.
   */
  cleanGrouping: (
    grouping: readonly EventGroupLevelInput[] | undefined,
    unoffered: ReadonlySet<string>,
  ) => readonly EventGroupLevelInput[] | undefined;
  /**
   * The sorts without those by an unoffered tag, none when all went.
   */
  cleanSorts: (
    sorts: readonly UrlSort[] | undefined,
    unoffered: ReadonlySet<string>,
  ) => readonly UrlSort[] | undefined;
  /**
   * What the link changes to drop them; nothing when none is named.
   */
  dropUnofferedTags: (
    search: Readonly<QueryParameters>,
    fields: readonly EventGroupField[],
  ) => Partial<QueryParameters> | undefined;
}
