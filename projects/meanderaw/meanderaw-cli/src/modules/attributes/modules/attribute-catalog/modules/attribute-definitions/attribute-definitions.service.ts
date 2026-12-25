import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { IS_REDUCIBLE_METADATA } from "../../../../attributes.constants";
import { AttributesService } from "../../../../attributes.service";
import { AttributeExpressionsService } from "../../../attribute-expressions/attribute-expressions.service";

import {
  DECIMAL_SCALE,
  FLAG_FIELDS,
  NUMBER_FIELD_FLAGS,
  SHAPE_FIELDS,
  SHAPE_SECTION,
  UnplacedAttributeError,
  VALUE_FLAGS,
  VALUE_SLUG_PATTERN,
} from "./attribute-definitions.constants";

import type { AttributeMetadata } from "../../../../attributes.types";
import type { AttributeDefinition } from "./attribute-definitions.types";

/**
 * Describes every attribute as a field or a value of one, from its metadata, with the slug each held value links to.
 */
@Injectable()
export class AttributeDefinitionsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(AttributeExpressionsService)
    private readonly expressionsService: AttributeExpressionsService,
  ) {}

  // 🔐 Private Fields

  /** Built from the metadata the first time it is asked for. */
  private index:
    | undefined
    | {
        byKey: ReadonlyMap<string, AttributeDefinition>;
        bySlug: ReadonlyMap<string, AttributeDefinition>;
      };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One metadata's attribute: a number is a field, a flag a value of one. */
  private attribute(
    metadata: AttributeMetadata | typeof IS_REDUCIBLE_METADATA,
  ): AttributeDefinition {
    const { description, key, name, valueType } = metadata;
    const isFlag = valueType === "boolean";
    const { parentSlug, section } = this.place(metadata);

    return {
      ...(isFlag ? VALUE_FLAGS : NUMBER_FIELD_FLAGS),
      expression: this.expressionsService.expression(key) ?? null,
      isNumber: !isFlag,
      key,
      level: isFlag ? "value" : "attribute",
      link: ("link" in metadata ? metadata.link : undefined) ?? null,
      name: name.replace(/^Is /u, ""),
      note: description,
      parentSlug,
      rank: 0,
      section,
      slug: _.kebabCase(key.replace(/^is(?=[A-Z])/u, "")),
      value: null,
    };
  }

  /** The shape fields, the flag fields, then every metadata's attribute, fields ranked in that order. */
  private built(): AttributeDefinition[] {
    const shapes = SHAPE_FIELDS.map(
      ({ description, flags, key, name }): AttributeDefinition => ({
        ...flags,
        expression: null,
        isNumber: true,
        key,
        level: "attribute",
        link: null,
        name,
        note: description,
        parentSlug: null,
        rank: 0,
        section: SHAPE_SECTION,
        slug: key,
        value: null,
      }),
    );
    const groups = FLAG_FIELDS.map(
      ({ description, flags, name, section, slug }): AttributeDefinition => ({
        ...flags,
        expression: null,
        isNumber: false,
        key: null,
        level: "attribute",
        link: null,
        name,
        note: description,
        parentSlug: null,
        rank: 0,
        section,
        slug,
        value: null,
      }),
    );
    const measured = [
      ...this.attributesService.metadata(),
      IS_REDUCIBLE_METADATA,
    ].map((metadata) => this.attribute(metadata));
    let rank = 0;

    return [...shapes, ...groups, ...measured].map((definition) =>
      definition.level === "attribute"
        ? { ...definition, rank: (rank += 1) }
        : definition,
    );
  }

  /** The definitions by key and by slug. */
  private indexed(): NonNullable<AttributeDefinitionsService["index"]> {
    if (this.index !== undefined) return this.index;

    const definitions = this.built();

    this.index = {
      byKey: new Map(
        definitions.flatMap((definition) =>
          definition.key === null ? [] : [[definition.key, definition]],
        ),
      ),
      bySlug: new Map(
        definitions.map((definition) => [definition.slug, definition]),
      ),
    };

    return this.index;
  }

  /** Where a metadata puts its attribute: a flag beneath its field, a number under its heading. */
  private place(
    metadata: AttributeMetadata | typeof IS_REDUCIBLE_METADATA,
  ): Pick<AttributeDefinition, "parentSlug" | "section"> {
    const parentSlug = "field" in metadata ? (metadata.field ?? null) : null;
    const section = "section" in metadata ? (metadata.section ?? null) : null;
    const place = metadata.valueType === "boolean" ? parentSlug : section;

    if (place === null) throw new UnplacedAttributeError(metadata.key);

    return { parentSlug, section };
  }

  /** A value's slug, its point a `-`, since a slug holds no other mark. */
  private spelled(number: AttributeDefinition, value: number): string {
    return `${number.slug}-${String(value).replace(".", "-")}`;
  }

  /** A number's value for one number already rounded. */
  private valueOf(
    number: AttributeDefinition,
    value: number,
  ): AttributeDefinition {
    return {
      ...VALUE_FLAGS,
      expression: null,
      isNumber: false,
      key: null,
      level: "value",
      link: null,
      name: String(value),
      note: null,
      parentSlug: number.slug,
      rank: 0,
      section: null,
      slug: this.spelled(number, value),
      value,
    };
  }

  /** A number's value slug, rounded to four places; none for zero. */
  private valueSlug(
    number: AttributeDefinition,
    value: number,
  ): string | undefined {
    const rounded = Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE;

    return rounded === 0 ? undefined : this.spelled(number, rounded);
  }

  // 🌎 Public Methods

  /** Every field and flag; a number's values come from the values found. */
  public definitions(): readonly AttributeDefinition[] {
    return [...this.indexed().bySlug.values()];
  }

  /** The slug a meander holding `value` under `key` links to: none for zero or false. */
  public linkSlug(key: string, value: boolean | number): string | undefined {
    const definition = this.indexed().byKey.get(key);

    if (definition === undefined) throw new UnplacedAttributeError(key);
    if (value === false) return undefined;
    if (value === true) return definition.slug;

    return this.valueSlug(definition, value);
  }

  /** The number value a slug names; undefined for any other slug. */
  public valueDefinition(slug: string): AttributeDefinition | undefined {
    const { number = "", value = "" } =
      VALUE_SLUG_PATTERN.exec(slug)?.groups ?? {};
    const attribute = this.indexed().bySlug.get(number);

    if (attribute?.isNumber !== true) return undefined;

    // Only the spelling `linkSlug` writes, so no value has two slugs.
    const read = Number(value.replace("-", "."));

    return this.valueSlug(attribute, read) === slug
      ? this.valueOf(attribute, read)
      : undefined;
  }
}
