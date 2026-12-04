import { useMemo } from "react";

import {
  GENERIC_TAG_ICON,
  GLYPH_BY_TAG_NAME,
  ICON_BY_TAG_NAME,
} from "../../../components/calendar-events/tag-pill-label/tag-pill-label.constants";
import { useIconName } from "../../tags/use-icon-name/use-icon-name";

import type { EventFacet } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagLead } from "../../../components/calendar-events/tag-pill-label/tag-pill-label.types";
import type { UseTagPillResult } from "./use-tag-pill.types";

// 🧩 Hook

/**
 * Picks a tag's icon, glyph and lead for its pill.
 */
export function useTagPill(): UseTagPillResult {
  // 🪝 Hooks
  const { isIconName } = useIconName();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The symbol of a tag by its last two names.
     */
    const getTagGlyph = (label: string): string | undefined => {
      const names = label.split(" / ");
      const name = names.at(-1) ?? label;

      return (
        GLYPH_BY_TAG_NAME[names.slice(-2).join(" / ")] ??
        GLYPH_BY_TAG_NAME[name] ??
        GLYPH_BY_TAG_NAME[name.replace(/ Focal$/u, "")]
      );
    };
    /**
     * What leads a name: its symbol, else the icon its name implies.
     */
    const getTagLead = (icon: string | undefined, label: string): TagLead => {
      const glyph = getTagGlyph(label);

      if (glyph !== undefined) {
        return { kind: "glyph", value: glyph };
      }

      const named = ICON_BY_TAG_NAME[label.split(" / ").at(-1) ?? label];

      if (named !== undefined) {
        return { kind: "icon", value: named };
      }

      return {
        kind: "icon",
        value: icon !== undefined && isIconName(icon) ? icon : GENERIC_TAG_ICON,
      };
    };
    /**
     * The lucide slug of each root and tag that has an icon.
     */
    const createTagIcons = (
      facets: readonly EventFacet[],
    ): Map<string, string> => {
      const icons = new Map<string, string>();

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const facet of facets) {
        if (typeof facet.icon === "string") {
          icons.set(facet.id, facet.icon);
        }

        for (const value of facet.values) {
          if (typeof value.icon === "string") {
            icons.set(value.id, value.icon);
          }
        }
      }

      return icons;
    };

    return { createTagIcons, getTagGlyph, getTagLead };
  }, [isIconName]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
