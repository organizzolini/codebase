import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Trash2,
} from "lucide-react";
import { createElement, useMemo } from "react";

import { Button, ButtonGroup } from "@codebase/presentation";

import { useFieldNodes } from "../../../hooks/cascader/use-field-nodes/use-field-nodes";
import { useGallerySort } from "../../../hooks/gallery/use-gallery-sort/use-gallery-sort";
import { useMoveItem } from "../../../hooks/gallery/use-move-item/use-move-item";
import { MAXIMUM_SORTS } from "../../../hooks/use-gallery-search/use-gallery-search.constants";
import { GallerySegment } from "../gallery-cascader/components/gallery-segment/gallery-segment";
import {
  SEGMENT_CLASS,
  STRIP_CLASS,
} from "../gallery-cascader/components/gallery-segment/gallery-segment.constants";
import { GalleryCascader } from "../gallery-cascader/gallery-cascader";
import {
  DESCRIPTION_CLASS,
  SURFACE_PICKER_CLASS,
} from "../gallery-cascader/gallery-cascader.constants";
import { GallerySurface } from "../gallery-surface/gallery-surface";

import { DIRECTION_ARROWS } from "./gallery-sort.constants";

import type { SortEntry } from "../../../hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryCharacteristic } from "../meander-gallery/meanders-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The sort fields, the sorts in force, and how to change them.
 */
export interface GallerySortProperties {
  /** The catalog, whose keys join the shape fields as fields to sort by. */
  characteristics: readonly GalleryCharacteristic[];
  className?: string;
  onSortsChange: (sorts: SortEntry[]) => void;
  /** The fields sorted by, first to last, each with its direction. */
  sorts: readonly SortEntry[];
}

// 🧩 Component

/**
 * Renders the Sort button, whose cascader ticks fields into sorts, and a segment with a menu for each.
 */
export function GallerySort(
  properties: Readonly<GallerySortProperties>,
): ReactNode {
  const { characteristics, className, onSortsChange, sorts } = properties;

  // 🪝 Hooks
  const { createSortFields, reverseSort, toggleSort } = useGallerySort();
  const { moveItem } = useMoveItem();
  const { createFieldNodes } = useFieldNodes();
  const fields = useMemo(
    () => createSortFields(characteristics),
    [characteristics, createSortFields],
  );
  const items = useMemo(
    () => createFieldNodes(fields),
    [createFieldNodes, fields],
  );

  // 🏗 Setup
  const labelOf = (key: string): string =>
    fields.find((field) => field.key === key)?.label ?? key;

  // 💪 Handlers
  // Ticking adds a field, ascending, at the end, up to the most.
  const handleToggle = (key: string): void => {
    onSortsChange(toggleSort(sorts, key));
  };

  const handleReverse = (index: number): void => {
    onSortsChange(reverseSort(sorts, index));
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="gallery-sort"
    >
      <ButtonGroup
        aria-label="Sort"
        className={STRIP_CLASS}
      >
        <GallerySurface
          contentClassName={SURFACE_PICKER_CLASS}
          title="Sort"
          trigger={
            <Button
              className="in-data-[slot=button-group]:rounded-r-none"
              size="sm"
              variant="outline"
            >
              <ArrowUpDown aria-hidden="true" />
              Sort
            </Button>
          }
        >
          <GalleryCascader
            checked={sorts.map(({ field }) => field)}
            className={DESCRIPTION_CLASS}
            items={items}
            label="Sort by"
            max={MAXIMUM_SORTS}
            onToggle={handleToggle}
          />
        </GallerySurface>
        {sorts.map(({ direction, field }, index) => (
          <GallerySegment
            key={field}
            actions={[
              {
                icon: ArrowLeft,
                isDisabled: index === 0,
                label: "Move left",
                onSelect: () => {
                  onSortsChange(moveItem(sorts, index, -1));
                },
              },
              {
                icon: ArrowRight,
                isDisabled: index === sorts.length - 1,
                label: "Move right",
                onSelect: () => {
                  onSortsChange(moveItem(sorts, index, 1));
                },
              },
              {
                icon: ArrowDownUp,
                label: "Reverse",
                onSelect: () => {
                  handleReverse(index);
                },
              },
              {
                icon: Trash2,
                isDestructive: true,
                label: "Remove",
                onSelect: () => {
                  handleToggle(field);
                },
              },
            ]}
            ariaLabel={`Sorted by ${labelOf(field)}, ${direction === "asc" ? "ascending" : "descending"}`}
            className={SEGMENT_CLASS}
            label={
              <>
                {labelOf(field)}
                {createElement(DIRECTION_ARROWS[direction], {
                  "aria-hidden": true,
                })}
              </>
            }
            menuLabel={`${labelOf(field)} sorting options`}
          />
        ))}
      </ButtonGroup>
    </div>
  );
}
