import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { orbitalPoints } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  COMPOUND_ASPECT_BODIES,
} from "../../../../../perfective/modules/aspects/aspects.constants";
import {
  BODY_SECTION_BY_TYPE,
  BODY_TYPE_BY_BODY,
  BODY_TYPE_ICON_BY_CLASS,
  ORDERED_BODIES,
} from "../../../tag-paths/tag-values.constants";

import {
  BODY_NOTES,
  ORBITAL_POINT_NOTES,
  POINT_NOTES,
} from "./tag-metadata-notes.constants";
import { TAG_TAXONOMY } from "./tag-metadata.constants";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type {
  TagDefinition,
  TagFieldDefinition,
  TagFields,
  TagPath,
} from "../../tags.types";

/**
 * Holds the taxonomy of fields and values, and reads what each tag is stored with.
 */
@Injectable()
export class TagMetadataService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    const named: Readonly<Record<string, TagDefinition[]>> = {
      Body: this.bodyValues(),
      "Focal Body": this.focalValues(),
    };
    this.taxonomy = TAG_TAXONOMY.map((field) => ({
      ...field,
      values: named[field.name] ?? field.values,
    }));
    this.fieldsByPath = new Map(
      this.taxonomy.flatMap((field, index) => [
        [field.name, this.fieldsOf(field, index, true)],
        ...field.values.map((value, place): [string, TagFields] => [
          `${field.name}\u0000${value.name}`,
          this.fieldsOf(value, place, false),
        ]),
      ]),
    );
  }

  // 🔐 Private Fields

  /** What each known tag is stored with, by its names. */
  private readonly fieldsByPath: ReadonlyMap<string, TagFields>;

  // 🔑 Public Fields

  /** Every field with its values, in rank order. */
  public readonly taxonomy: readonly TagFieldDefinition[];

  // 🔏 Private Methods

  /** A body's note: its own, or what a planet's orbital point is. */
  private bodyNote(body: Body): string {
    const name = this.ephemerisConstantsService.bodyDisplayName(body);
    const orbital = orbitalPoints.find((point) => point.name === body);

    return orbital === undefined
      ? (BODY_NOTES[name] ?? POINT_NOTES[name] ?? "")
      : ORBITAL_POINT_NOTES[orbital.kind](
          this.ephemerisConstantsService.bodyDisplayName(orbital.planet),
        );
  }

  /** Every body events carry, sectioned by its type. */
  private bodyValues(): TagDefinition[] {
    const carried = new Set<Body>(aspectBodies);

    return ORDERED_BODIES.filter((body) => carried.has(body)).map((body) => {
      const name = this.ephemerisConstantsService.bodyDisplayName(body);
      const [type, bodyClass = type] = BODY_TYPE_BY_BODY[body];

      return {
        icon:
          { Aphelion: "arrow-up-right", Perihelion: "arrow-down-left" }[
            name.slice(name.lastIndexOf(" ") + 1)
          ] ??
          { Moon: "moon", Sun: "sun" }[name] ??
          BODY_TYPE_ICON_BY_CLASS[bodyClass] ??
          (type === "Asteroid" ? "mountain" : "map-pin"),
        name,
        note: this.bodyNote(body),
        section: BODY_SECTION_BY_TYPE[type],
      };
    });
  }

  /** What a tag is stored with; only a field heads a menu and sorts. */
  private fieldsOf(
    tag: TagDefinition,
    index: number,
    isField: boolean,
  ): TagFields {
    // Selecting or sorting by `duration` means the event's own column.
    const isColumn = isField && tag.name !== "Duration";

    return {
      icon: tag.icon,
      isDefaultGroup: tag.name === "Event Type" && isField,
      isFilterable: true,
      isGroupable: true,
      isSelectable: isColumn,
      isSortable: isColumn,
      note: tag.note,
      rank: index + 1,
      section: tag.section ?? null,
    };
  }

  /** The focal body values, in body order. */
  private focalValues(): TagDefinition[] {
    const focal = new Set(COMPOUND_ASPECT_BODIES);

    return ORDERED_BODIES.filter((body) => focal.has(body)).map((body) => {
      const name = this.ephemerisConstantsService.bodyDisplayName(body);

      return {
        icon: "crosshair",
        name: `${name} Focal`,
        note: `The pattern points at ${name}.`,
      };
    });
  }

  // 🌎 Public Methods

  /** Every field and value the taxonomy holds, each field before its values. */
  public knownTagPaths(): TagPath[] {
    return this.taxonomy.flatMap((field): TagPath[] => [
      [field.name],
      ...field.values.map((value): TagPath => [field.name, value.name]),
    ]);
  }

  /**
   * What the tag at `path` is stored with; an unknown raw tag is a root with no icon or note that does not sort.
   */
  public tagFields(path: TagPath): TagFields {
    const known = this.fieldsByPath.get(path.join("\u0000"));

    return _.clone(
      known ?? {
        icon: null,
        isDefaultGroup: true,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: false,
        note: null,
        rank: 0,
        section: null,
      },
    );
  }
}
