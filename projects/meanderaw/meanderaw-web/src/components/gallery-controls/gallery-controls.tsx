import { useMemo } from "react";

import { useGallerySearch } from "../../hooks/use-gallery-search/use-gallery-search";
import { createFilterFields } from "../filter-model/filter-model.utilities";

import { GalleryFilters } from "./components/gallery-filters/gallery-filters";
import { GalleryGroupBy } from "./components/gallery-group-by/gallery-group-by";
import { GalleryPager } from "./components/gallery-pager/gallery-pager";
import { GallerySort } from "./components/gallery-sort/gallery-sort";
import { GalleryView as GalleryViewControl } from "./components/gallery-view/gallery-view";

import type {
  GalleryView,
  SortEntry,
} from "../../hooks/use-gallery-search/use-gallery-search.types";
import type { UseMeandersResult } from "../../hooks/use-meanders/use-meanders.types";
import type { FilterLink } from "../filter-query/filter-query.types";
import type {
  GalleryCharacteristic,
  MeandersPage,
} from "../meanders-api/meanders-api.types";
import type { GroupField } from "./components/gallery-group-by/gallery-group-by.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the toolbar's controls accept.
 */
export interface GalleryControlsProperties {
  characteristics: readonly GalleryCharacteristic[];
  groupFields: readonly GroupField[];
  grouping: readonly string[];
  link: FilterLink;
  page: MeandersPage;
  paging: UseMeandersResult;
  size: number;
  sorts: readonly SortEntry[];
  view: GalleryView;
}

// 🧩 Component

/**
 * Renders the toolbar's controls, which flow inline: View, Group, Sort, the filter strip, and the pager.
 */
export function GalleryControls(
  properties: Readonly<GalleryControlsProperties>,
): ReactNode {
  const {
    characteristics,
    groupFields,
    grouping,
    link,
    page,
    paging,
    size,
    sorts,
    view,
  } = properties;

  // 🪝 Hooks
  const {
    handleFilterChange,
    handleGroupChange,
    handleSizeChange,
    handleSortChange,
    handleViewApply,
  } = useGallerySearch();

  // 🏗 Setup
  const fields = useMemo(
    () => createFilterFields(characteristics),
    [characteristics],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <GalleryViewControl
        characteristics={characteristics}
        className="flex flex-wrap items-center gap-2"
        current={{ group: grouping, link, sorts, view }}
        onApply={handleViewApply}
      />
      <GalleryGroupBy
        fields={groupFields}
        grouping={grouping}
        onGroupingChange={handleGroupChange}
      />
      <GallerySort
        characteristics={characteristics}
        onSortsChange={handleSortChange}
        sorts={sorts}
      />
      <GalleryFilters
        className="min-w-0"
        fields={fields}
        link={link}
        onLinkChange={handleFilterChange}
      />
      <GalleryPager
        className="flex shrink-0 items-center gap-2"
        first={paging.range.first}
        last={paging.range.last}
        onPage={paging.select}
        onSizeChange={handleSizeChange}
        pageCount={paging.pageCount}
        size={size}
        total={page.totalCount}
      />
    </>
  );
}
