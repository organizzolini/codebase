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
} from "../../../attribute-paths/attribute-values.constants";

import {
  BODY_NOTES,
  ORBITAL_POINT_NOTES,
  POINT_NOTES,
} from "./attribute-metadata-notes.constants";
import { ATTRIBUTE_TAXONOMY } from "./attribute-metadata.constants";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type {
  AttributeDefinition,
  AttributeFieldDefinition,
  AttributeFields,
  AttributePath,
} from "../../attributes.types";

/**
 * Holds the taxonomy of fields and values, and reads what each attribute is stored with.
 */
@Injectable()
export class AttributeMetadataService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    const named: Readonly<Record<string, AttributeDefinition[]>> = {
      Body: this.bodyValues(),
      "Focal Body": this.focalValues(),
    };
    this.taxonomy = ATTRIBUTE_TAXONOMY.map((field) => ({
      ...field,
      values: named[field.name] ?? field.values,
    }));
    this.fieldsByPath = new Map(
      this.taxonomy.flatMap((field, index) => [
        [field.name, this.fieldsOf(field, index, true)],
        ...field.values.map((value, place): [string, AttributeFields] => [
          `${field.name}\u0000${value.name}`,
          this.fieldsOf(value, place, false),
        ]),
      ]),
    );
  }

  // 🔐 Private Fields

  /** What each known attribute is stored with, by its names. */
  private readonly fieldsByPath: ReadonlyMap<string, AttributeFields>;

  // 🔑 Public Fields

  /** Every field with its values, in rank order. */
  public readonly taxonomy: readonly AttributeFieldDefinition[];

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
  private bodyValues(): AttributeDefinition[] {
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

  /** What an attribute is stored with; only a field heads a menu and sorts. */
  private fieldsOf(
    definition: AttributeDefinition,
    index: number,
    isField: boolean,
  ): AttributeFields {
    // Selecting or sorting by `duration` means the event's own column.
    const isColumn = isField && definition.name !== "Duration";

    return {
      icon: definition.icon,
      isDefaultGroup: definition.name === "Event Type" && isField,
      isFilterable: true,
      isGroupable: true,
      isSelectable: isColumn,
      isSortable: isColumn,
      note: definition.note,
      rank: index + 1,
      section: definition.section ?? null,
    };
  }

  /** The focal body values, in body order. */
  private focalValues(): AttributeDefinition[] {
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

  /**
   * What the attribute at `path` is stored with; an unknown raw tag is a root with no icon or note that does not sort.
   */
  public attributeFields(path: AttributePath): AttributeFields {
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

  /** Every field and value the taxonomy holds, each field before its values. */
  public knownAttributePaths(): AttributePath[] {
    return this.taxonomy.flatMap((field): AttributePath[] => [
      [field.name],
      ...field.values.map((value): AttributePath => [field.name, value.name]),
    ]);
  }
}
