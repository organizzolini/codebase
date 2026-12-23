import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { orbitalPoints } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { tagSlugPath } from "../../tags.utilities";

import { ORBITAL_POINT_NOTES, TAG_NOTES } from "./tag-metadata-notes.constants";
import {
  GROUPABLE_TAGS,
  TAG_ICON_BY_NAME,
  TAG_MENU_EXCLUSIONS,
  TAG_METADATA,
} from "./tag-metadata.constants";

import type { TagMenuFlags, TagMetadata } from "../../tags.types";

/**
 * Reads the menu flags, icon and note a tag node is stored with.
 */
@Injectable()
export class TagMetadataService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.orbitalPointNotes = Object.fromEntries(
      orbitalPoints.map(({ kind, name, planet }) => [
        tagSlugPath([
          "Body",
          "Point",
          this.ephemerisConstantsService.bodyDisplayName(name),
        ]),
        ORBITAL_POINT_NOTES[kind](
          this.ephemerisConstantsService.bodyDisplayName(planet),
        ),
      ]),
    );
  }

  // 🔐 Private Fields

  /** The note of every planet's orbital points, by slug path. */
  private readonly orbitalPointNotes: Readonly<Record<string, string>>;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The icon of the nearest ancestor of `path` with a metadata entry.
   */
  private inheritedIcon(path: readonly string[]): null | string {
    for (let length = path.length - 1; length > 0; length -= 1) {
      const inherited = TAG_METADATA[tagSlugPath(path.slice(0, length))]?.[0];

      if (inherited !== undefined) {
        return inherited;
      }
    }

    return null;
  }

  /**
   * The icon of the node at `path`: its own entry, else one for its name or its last word, else the nearest ancestor's.
   */
  private tagIcon(path: readonly string[]): null | string {
    const name = path.at(-1) ?? "";
    const own =
      TAG_METADATA[tagSlugPath(path)]?.[0] ??
      TAG_ICON_BY_NAME[name] ??
      TAG_ICON_BY_NAME[name.slice(name.lastIndexOf(" ") + 1)];

    return own ?? this.inheritedIcon(path);
  }

  // 🌎 Public Methods

  /**
   * Whether each menu offers the node at `path`: every tag is grouped by, leaves included; structural tags are only grouped and sorted, applied ones filtered and grouped.
   */
  public tagMenuFlags(path: readonly string[]): TagMenuFlags {
    const key = tagSlugPath(path);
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
  public tagMetadata(path: readonly string[]): TagMetadata {
    const key = tagSlugPath(path);
    const [, note = null] = TAG_METADATA[key] ?? [];

    return {
      icon: this.tagIcon(path),
      note:
        note ??
        TAG_NOTES[key] ??
        this.orbitalPointNotes[key] ??
        (key.startsWith("planetary_synodic_") && path.length > 3
          ? "A phase of the planet's cycle with the Sun."
          : null),
    };
  }
}
