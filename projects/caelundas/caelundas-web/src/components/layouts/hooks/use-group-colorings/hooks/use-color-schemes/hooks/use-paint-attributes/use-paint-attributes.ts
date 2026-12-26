import { useCallback } from "react";

import { COLOR_PALETTE } from "../../../../calendar-color-schemes.constants";

import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  ColorLegendEntry,
  LevelPainter,
} from "../../../../calendar-color-schemes.types";
import type { UsePaintAttributesResult } from "./use-paint-attributes.types";

// 🧩 Hook

/**
 * Gives each value a level groups by a palette color.
 */
export function usePaintAttributes(): UsePaintAttributesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives each group of a level the next palette color.
   */
  const paintAttributes = useCallback(
    (
      level: readonly string[],
      fields: readonly EventGroupField[],
      offset: number,
    ): LevelPainter => {
      const picked = new Set(level);
      const colors = new Map<string, string>();
      const legend: ColorLegendEntry[] = [];
      const takeColor = (key: string, label: string): string => {
        const color = String(
          COLOR_PALETTE[(offset + legend.length) % COLOR_PALETTE.length],
        );

        legend.push({ color, key, label });

        return color;
      };

      for (const field of fields) {
        const isWhole = picked.has(field.id);
        const own =
          isWhole && level.length === 1
            ? field.values
            : field.values.filter((value) => picked.has(value.id));

        // Among other slugs a field is one group, which all its values share.
        if (isWhole && level.length > 1) {
          const shared = takeColor(field.id, field.label);

          for (const { id } of field.values) colors.set(id, shared);
        }

        for (const { id, name } of own) colors.set(id, takeColor(id, name));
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
