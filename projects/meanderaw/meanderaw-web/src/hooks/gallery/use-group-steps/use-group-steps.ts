import { useMemo } from "react";

import type { GroupField } from "../../../components/gallery/gallery-group-by/gallery-group-by.types";
import type { GroupStep } from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryMeander } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { UseGroupStepsResult } from "./use-group-steps.types";

// 🧩 Hook

/**
 * Reads the levels a meander falls under.
 */
export function useGroupSteps(): UseGroupStepsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Words a key as a person reads it.
     */
    const describeKey = (
      field: GroupField | undefined,
      value: string,
    ): string => {
      if (field?.type !== "boolean") {
        return value;
      }

      return value === "true" ? "Held" : "Not held";
    };
    /**
     * What a meander holds for a level: a characteristic it does not hold counts as 0.
     */
    const readHeld = (meander: GalleryMeander, field: string): number => {
      if (field === "rows") {
        return meander.rows;
      }

      if (field === "columns") {
        return meander.columns;
      }

      return (
        meander.characteristics.find(({ key }) => key === field)?.value ?? 0
      );
    };
    /**
     * The levels a meander falls under, outermost first, each with the id the group's header carries.
     */
    const readSteps = (
      meander: GalleryMeander,
      grouping: readonly string[],
      fields: readonly GroupField[],
    ): GroupStep[] => {
      const steps: GroupStep[] = [];
      let id = "";

      for (const name of grouping) {
        const field = fields.find(({ key }) => key === name);
        const held = readHeld(meander, name);
        // As the API words the group: a boolean reads true or false.
        const key =
          field?.type === "boolean" ? String(Boolean(held)) : String(held);

        id = `${id}/${name}=${key}`;
        steps.push({ field, id, key, name });
      }

      return steps;
    };

    return { describeKey, readSteps };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
