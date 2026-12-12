import { GroupedGallery } from "./components/grouped-gallery/grouped-gallery";
import { MeanderGallery } from "./components/meander-gallery/meander-gallery";
import { useEndReached } from "./hooks/use-end-reached/use-end-reached";
import { useMeanderGallery } from "./hooks/use-meander-gallery/use-meander-gallery";

import type {
  GalleryView,
  SortEntry,
} from "../../hooks/use-gallery-search/use-gallery-search.types";
import type { UseMeandersResult } from "../../hooks/use-meanders/use-meanders.types";
import type { FilterGroup } from "../filter-model/filter-model.types";
import type { GroupField } from "../gallery-controls/components/gallery-group-by/gallery-group-by.types";
import type {
  GalleryCharacteristic,
  GalleryGroup,
} from "../meanders-api/meanders-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the gallery body accepts.
 */
export interface GalleryBodyProperties {
  catalog: readonly GalleryCharacteristic[];
  fields: readonly GroupField[];
  filter: FilterGroup | undefined;
  grouping: readonly string[];
  groups: GalleryGroup[] | undefined;
  isFiltered: boolean;
  paging: UseMeandersResult;
  repeats: number;
  size: number;
  sorts: readonly SortEntry[];
  view: GalleryView;
}

// 🧩 Component

/**
 * Renders the meanders of the pages showing, in groups when grouped, and asks
 * for the next page at the end.
 */
export function GalleryBody(
  properties: Readonly<GalleryBodyProperties>,
): ReactNode {
  const {
    catalog,
    fields,
    filter,
    grouping,
    groups,
    isFiltered,
    paging,
    repeats,
    size,
    sorts,
    view,
  } = properties;

  // 🪝 Hooks
  const { listActiveKeys } = useMeanderGallery();
  const { setElement: setEnd } = useEndReached(paging.append, paging.hasMore);

  // 🏗 Setup
  // The characteristics every card shows first, whatever else it holds.
  const activeKeys = listActiveKeys({ filter, grouping, sorts });
  const isWaiting = paging.isLoading && paging.meanders.length === 0;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {isWaiting ? null : groups === undefined ? (
        <MeanderGallery
          activeKeys={activeKeys}
          catalog={catalog}
          isFiltered={isFiltered}
          loadError={paging.loadError}
          meanders={paging.meanders}
          onRetry={paging.retry}
          repeats={repeats}
          view={view}
        />
      ) : (
        <GroupedGallery
          activeKeys={activeKeys}
          catalog={catalog}
          fields={fields}
          grouping={grouping}
          groups={groups}
          isFiltered={isFiltered}
          loadError={paging.loadError}
          meanders={paging.meanders}
          offset={(paging.range.first - 1) * size}
          onRetry={paging.retry}
          repeats={repeats}
          view={view}
        />
      )}
      <div
        ref={setEnd}
        aria-hidden="true"
        data-testid="gallery-end"
      />
      {paging.isLoading ? (
        <p
          className="py-4 text-center text-sm text-muted-foreground"
          role="status"
        >
          Loading…
        </p>
      ) : null}
    </>
  );
}
