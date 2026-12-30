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
  ROOT_ATTRIBUTES,
} from "./attribute-metadata-notes.constants";
import { ATTRIBUTE_TAXONOMY } from "./attribute-metadata.constants";
import { rows } from "./attribute-metadata.utilities";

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
    this.roots = rows(ROOT_ATTRIBUTES);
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

  /** The roots every field sits under, in rank order. */
  public readonly roots: readonly AttributeDefinition[];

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

  /** Every body events carry, sectioned by its type; the Earth, which no ephemeris places, follows Venus. */
  private bodyValues(): AttributeDefinition[] {
    const carried = new Set<Body>(aspectBodies);

    const values = ORDERED_BODIES.filter((body) => carried.has(body)).map(
      (body) => {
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
      },
    );

    return values.toSpliced(
      values.findIndex(({ name }) => name === "Venus") + 1,
      0,
      {
        icon: "earth",
        name: "Earth",
        note: BODY_NOTES["Earth"] ?? "",
        section: BODY_SECTION_BY_TYPE.Planet,
      },
    );
  }

  /** What an attribute is stored with; only a field sorts and takes no heading. */
  private fieldsOf(
    definition: AttributeDefinition,
    index: number,
    isField: boolean,
  ): AttributeFields {
    // Selecting or sorting by `duration` means the event's own column.
    const isColumn = isField && definition.name !== "Duration";

    return {
      icon: definition.icon,
      isDefaultGroup:
        isField &&
        (definition.name === "Event Type" || definition.name === "Body"),
      isFilterable: true,
      isGroupable: true,
      isSelectable: isColumn,
      isSortable: isColumn,
      note: definition.note,
      rank: index + 1,
      // A field's heading is its root, so it stores none.
      section: isField ? null : (definition.section ?? null),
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
   * What the field or value at `path` is stored with; throws on one the taxonomy lacks.
   */
  public attributeFields(path: AttributePath): AttributeFields {
    const known = this.fieldsByPath.get(path.join("\u0000"));

    if (known === undefined) {
      throw new Error(`🚫 The taxonomy has no attribute "${path.join(": ")}".`);
    }

    return _.clone(known);
  }

  /** Every field and value the taxonomy holds, each field before its values. */
  public knownAttributePaths(): AttributePath[] {
    return this.taxonomy.flatMap((field): AttributePath[] => [
      [field.name],
      ...field.values.map((value): AttributePath => [field.name, value.name]),
    ]);
  }

  /** What a root is stored with: it is in no menu and has no heading. */
  public rootFields(root: string): AttributeFields {
    const index = this.roots.findIndex(({ name }) => name === root);
    const { icon = null, note = null } = this.roots[index] ?? {};

    return {
      icon,
      isDefaultGroup: false,
      isFilterable: false,
      isGroupable: false,
      isSelectable: false,
      isSortable: false,
      note,
      rank: index + 1,
      section: null,
    };
  }

  /** The root a field sits under; throws on a field the taxonomy lacks. */
  public rootOf(field: string): string {
    const found = this.taxonomy.find(({ name }) => name === field);

    if (found === undefined) {
      throw new Error(`🚫 The taxonomy has no attribute "${field}".`);
    }

    return found.root;
  }
}
