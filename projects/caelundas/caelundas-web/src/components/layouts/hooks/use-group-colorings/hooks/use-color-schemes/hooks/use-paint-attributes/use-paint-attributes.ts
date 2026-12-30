import { useCallback } from "react";

import { COLOR_PALETTE } from "../../../../calendar-color-schemes.constants";

import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  ColorLegendEntry,
  FacetPainter,
} from "../../../../calendar-color-schemes.types";
import type { UsePaintAttributesResult } from "./use-paint-attributes.types";

// 🧩 Hook

/**
 * Gives each value a facet groups by a palette color.
 */
export function usePaintAttributes(): UsePaintAttributesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives each value of a field the next palette color.
   */
  const paintAttributes = useCallback(
    (field: EventGroupField, offset: number): FacetPainter => {
      const colors = new Map<string, string>();
      const legend: ColorLegendEntry[] = [];

      for (const { id, name } of field.values) {
        const color = String(
          COLOR_PALETTE[(offset + legend.length) % COLOR_PALETTE.length],
        );

        legend.push({ color, key: id, label: name });
        colors.set(id, color);
      }

      return {
        colorOf: (event) =>
          event.attributes
            .map((attribute) => colors.get(attribute.id))
            .find((color) => color !== undefined) ?? null,
        legend,
        tops: legend.length,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintAttributes };
}
