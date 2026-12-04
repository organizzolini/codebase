import { useMemo } from "react";

import { MAXIMUM_PILLS } from "../../../components/meander/meander-characteristics/meander-characteristics.constants";

import type {
  GalleryCharacteristic,
  GalleryMeander,
} from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { CharacteristicPill } from "../../../components/meander/meander-characteristics/meander-characteristics.types";
import type { UseMeanderCharacteristicsResult } from "./use-meander-characteristics.types";

// 🧩 Hook

/**
 * Lists a meander's characteristics and splits the pills.
 */
export function useMeanderCharacteristics(): UseMeanderCharacteristicsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Splits pills into those shown, every active one then others up to four, and those under +N.
     */
    const splitPills = (
      pills: readonly CharacteristicPill[],
      activeKeys: readonly string[],
    ): { hidden: CharacteristicPill[]; shown: CharacteristicPill[] } => {
      const activeCount = pills.filter(({ key }) =>
        activeKeys.includes(key),
      ).length;
      const shownCount = Math.max(activeCount, MAXIMUM_PILLS);

      return {
        hidden: pills.slice(shownCount),
        shown: pills.slice(0, shownCount),
      };
    };
    /**
     * Lists what a meander holds, active characteristics first, each part by name, with catalog descriptions.
     */
    const listCharacteristics = (
      held: GalleryMeander["characteristics"],
      catalog: readonly GalleryCharacteristic[],
      activeKeys: readonly string[] = [],
    ): CharacteristicPill[] => {
      return held
        .map(({ key, name, value }) => {
          const entry = catalog.find((candidate) => candidate.key === key);

          return {
            description: entry?.description,
            isNumeric: entry?.valueType !== "boolean",
            key,
            name,
            value,
          };
        })
        .toSorted(
          (left, right) =>
            Number(activeKeys.includes(right.key)) -
              Number(activeKeys.includes(left.key)) ||
            left.name.localeCompare(right.name),
        );
    };

    return { listCharacteristics, splitPills };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
