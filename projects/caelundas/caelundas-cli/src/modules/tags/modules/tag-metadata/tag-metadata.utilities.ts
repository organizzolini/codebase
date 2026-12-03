import {
  GROUPABLE_TAGS,
  TAG_MENU_EXCLUSIONS,
} from "./tag-metadata-flags.constants";
import { TAG_NOTES } from "./tag-metadata-notes.constants";
import { TAG_ICON_BY_NAME, TAG_METADATA } from "./tag-metadata.constants";

import type { TagMenuFlags, TagMetadata } from "./tag-metadata.types";

// 🌎 Public Functions

/**
 * Whether each menu offers the node at `path`: every tag is grouped by, leaves included; structural tags are only grouped and sorted, applied ones filtered and grouped.
 */
export function tagMenuFlags(path: readonly string[]): TagMenuFlags {
  const key = path.join(" / ");
  const offers = (flag: keyof typeof TAG_MENU_EXCLUSIONS): boolean =>
    !TAG_MENU_EXCLUSIONS[flag].includes(key);
  const isStructural = GROUPABLE_TAGS.has(key);

  return {
    isDefaultGroup: offers("isDefaultGroup"),
    isFilterable: offers("isFilterable"),
    isGroupable: true,
    isSelectable: offers("isSelectable"),
    isSortable: isStructural && offers("isSortable"),
  };
}

/**
 * The icon and note of the node at `path`, from its metadata entry or the notes.
 */
export function tagMetadata(path: readonly string[]): TagMetadata {
  const key = path.join(" / ");
  const [, note = null] = TAG_METADATA[key] ?? [];

  return {
    icon: tagIcon(path),
    note:
      note ??
      TAG_NOTES[key] ??
      (key.startsWith("Planetary / Synodic / ") && path.length === 4
        ? "A phase of the planet's cycle with the Sun."
        : null),
  };
}

// 🔏 Private Functions

/**
 * The icon of the node at `path`: its own entry, else one for its name or its last word, else the nearest ancestor's.
 */
function tagIcon(path: readonly string[]): null | string {
  const name = path.at(-1) ?? "";
  const own =
    TAG_METADATA[path.join(" / ")]?.[0] ??
    TAG_ICON_BY_NAME[name] ??
    TAG_ICON_BY_NAME[name.slice(name.lastIndexOf(" ") + 1)];

  if (own !== undefined) {
    return own;
  }

  for (let length = path.length - 1; length > 0; length -= 1) {
    const inherited = TAG_METADATA[path.slice(0, length).join(" / ")]?.[0];

    if (inherited !== undefined) {
      return inherited;
    }
  }

  return null;
}
