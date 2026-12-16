import { useMemo } from "react";

import { useGallerySearch } from "../../hooks/use-gallery-search/use-gallery-search";

import { GalleryFilters } from "./components/gallery-filters/gallery-filters";
import { GalleryGroupBy } from "./components/gallery-group-by/gallery-group-by";
import { GalleryPager } from "./components/gallery-pager/gallery-pager";
import { GallerySort } from "./components/gallery-sort/gallery-sort";
import { GalleryView as GalleryViewControl } from "./components/gallery-view/gallery-view";
import { createFilterFields } from "./gallery-controls.utilities";

import type {
  GalleryView,
  GroupField,
  SortEntry,
} from "../../hooks/use-gallery-search/use-gallery-search.types";
import type {
  GalleryCharacteristic,
  MeandersPage,
  UseMeandersResult,
} from "../../hooks/use-meanders/use-meanders.types";
import type { FilterLink } from "./gallery-controls.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the toolbar's controls accept.
 */
export interface GalleryControlsProperties {
  characteristics: readonly GalleryCharacteristic[];
  className?: string;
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
    className,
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
    <div
      className={className}
      data-testid="gallery-controls"
    >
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
    </div>
  );
}
