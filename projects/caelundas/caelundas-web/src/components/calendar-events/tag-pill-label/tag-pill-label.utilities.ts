import { isIconName } from "../../calendar-query/tag-icon/tag-icon.utilities";

import {
  GENERIC_TAG_ICON,
  GLYPH_BY_TAG_NAME,
  ICON_BY_TAG_NAME,
} from "./tag-pill-label.constants";

import type { EventFacet } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagLead } from "./tag-pill-label.types";

// 🌎 Public Functions

/**
 * The lucide slug of each root and tag that has an icon, by its id, across the facets.
 */
export function createTagIcons(
  facets: readonly EventFacet[],
): Map<string, string> {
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
}

/**
 * The symbol of a tag by its last two names, else its last, or its body for "Sun Focal"; none when unknown.
 */
export function getTagGlyph(label: string): string | undefined {
  const names = label.split(" / ");
  const name = names.at(-1) ?? label;

  return (
    GLYPH_BY_TAG_NAME[names.slice(-2).join(" / ")] ??
    GLYPH_BY_TAG_NAME[name] ??
    GLYPH_BY_TAG_NAME[name.replace(/ Focal$/u, "")]
  );
}

/**
 * What leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
 */
export function getTagLead(icon: string | undefined, label: string): TagLead {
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
}

// 🔏 Private Functions
