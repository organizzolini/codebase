import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { IS_REDUCIBLE_METADATA } from "../../../../attributes.constants";
import { AttributesService } from "../../../../attributes.service";
import { AttributeExpressionsService } from "../../../attribute-expressions/attribute-expressions.service";
import { LETTER_ORIENTATION_NAMES } from "../../../submatrix-utilities/modules/letter-utilities/letter.constants";

import {
  DECIMAL_SCALE,
  FIELD_FLAGS,
  FLAG_FIELDS,
  NUMBER_FIELD_FLAGS,
  ROOT_FLAGS,
  ROOTS,
  SHAPE_FIELDS,
  UnplacedAttributeError,
  VALUE_FLAGS,
  VALUE_SLUG_PATTERN,
} from "./attribute-definitions.constants";

import type {
  AttributeLetter,
  AttributeMetadata,
} from "../../../../attributes.types";
import type { AttributeDefinition } from "./attribute-definitions.types";

/**
 * Describes every root, attribute and value from the metadata, with the slug each held value links to.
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

  /** One metadata's attribute: a number is a field, a flag or letter count a value of one. */
  private attribute(
    metadata: AttributeMetadata | typeof IS_REDUCIBLE_METADATA,
  ): AttributeDefinition {
    if ("letter" in metadata) {
      return this.turning(metadata, metadata.letter);
    }

    const { description, key, name, valueType } = metadata;
    const isFlag = valueType === "boolean";

    return {
      ...(isFlag ? VALUE_FLAGS : NUMBER_FIELD_FLAGS),
      defaultValue: null,
      expression: this.expressionsService.expression(key) ?? null,
      key,
      level: isFlag ? "value" : "attribute",
      link: ("link" in metadata ? metadata.link : undefined) ?? null,
      name: name.replace(/^Is /u, ""),
      note: description,
      parentSlug: isFlag ? this.fieldOf(metadata) : null,
      rank: 0,
      section: null,
      slug: _.kebabCase(key.replace(/^is(?=[A-Z])/u, "")),
      value: null,
      valueType: isFlag ? null : "number",
    };
  }

  /** The roots, then the shape fields, the flag fields and every metadata's attribute. */
  private built(): AttributeDefinition[] {
    const roots = ROOTS.map(
      ({ name, note, slug }, index): AttributeDefinition => ({
        ...ROOT_FLAGS,
        defaultValue: null,
        expression: null,
        key: null,
        level: "root",
        link: null,
        name,
        note,
        parentSlug: null,
        rank: index + 1,
        section: null,
        slug,
        value: null,
        valueType: null,
      }),
    );
    const shapes = SHAPE_FIELDS.map(
      ({
        defaultValue,
        description,
        flags,
        key,
        name,
      }): AttributeDefinition => ({
        ...flags,
        defaultValue,
        expression: null,
        key,
        level: "attribute",
        link: null,
        name,
        note: description,
        parentSlug: null,
        rank: 0,
        section: null,
        slug: key,
        value: null,
        valueType: "number",
      }),
    );
    const groups = FLAG_FIELDS.map(
      ({ description, flags, name, slug }): AttributeDefinition => ({
        ...flags,
        defaultValue: null,
        expression: null,
        key: null,
        level: "attribute",
        link: null,
        name,
        note: description,
        parentSlug: null,
        rank: 0,
        section: null,
        slug,
        value: null,
        valueType: "category",
      }),
    );
    const metadata = this.attributesService.metadata();
    const measured = [...metadata, IS_REDUCIBLE_METADATA].map((entry) =>
      this.attribute(entry),
    );

    return [
      ...roots,
      ...this.placed([...shapes, ...groups, ...measured]),
      ...this.forms(metadata),
    ];
  }

  /** The field a flag is a value of. */
  private fieldOf(
    metadata: AttributeMetadata | typeof IS_REDUCIBLE_METADATA,
  ): string {
    const field = "field" in metadata ? metadata.field : undefined;

    if (field === undefined) throw new UnplacedAttributeError(metadata.key);

    return field;
  }

  /** A field for each letter form under `letters`, in the order of its first key. */
  private forms(metadata: readonly AttributeMetadata[]): AttributeDefinition[] {
    const letters = _.sortBy(metadata, ({ key }) => key).flatMap(
      ({ letter }) => letter ?? [],
    );

    return _.uniqBy(letters, ({ slug }) => slug).map((letter, index) => ({
      ...FIELD_FLAGS,
      defaultValue: null,
      expression: null,
      key: null,
      level: "attribute",
      link: null,
      name: letter.name,
      note: letter.note,
      parentSlug: "letters",
      rank: index + 1,
      section: letter.script,
      slug: letter.slug,
      value: null,
      valueType: "category",
    }));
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

  /** Puts each attribute under the root that lists it, at its place there. */
  private placed(
    definitions: readonly AttributeDefinition[],
  ): AttributeDefinition[] {
    const places = new Map(
      ROOTS.flatMap(({ attributes, slug }) =>
        attributes.map(
          (attribute, index) =>
            [attribute, { parentSlug: slug, rank: index + 1 }] as const,
        ),
      ),
    );

    return definitions.map((definition) => {
      if (definition.level !== "attribute") return definition;

      const place = places.get(definition.slug);
      if (place === undefined) {
        throw new UnplacedAttributeError(definition.key ?? definition.slug);
      }

      return { ...definition, ...place };
    });
  }

  /** A value's slug, its point a `-`, since a slug holds no other mark. */
  private spelled(number: AttributeDefinition, value: number): string {
    return `${number.slug}-${String(value).replace(".", "-")}`;
  }

  /** A letter count: the turning of its form a meander holding it links to. */
  private turning(
    { description, key, name }: AttributeMetadata,
    letter: AttributeLetter,
  ): AttributeDefinition {
    return {
      ...VALUE_FLAGS,
      defaultValue: null,
      expression: null,
      key,
      level: "value",
      link: null,
      name,
      note: description,
      parentSlug: letter.slug,
      rank: LETTER_ORIENTATION_NAMES.indexOf(letter.turning) + 1,
      section: null,
      slug: _.kebabCase(key).replace(/-count$/u, ""),
      value: null,
      valueType: null,
    };
  }

  /** A number's value for one number already rounded. */
  private valueOf(
    number: AttributeDefinition,
    value: number,
  ): AttributeDefinition {
    return {
      ...VALUE_FLAGS,
      defaultValue: null,
      expression: null,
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
      valueType: null,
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

  /** Every root, field and flag; a number's values come from the values found. */
  public definitions(): readonly AttributeDefinition[] {
    return [...this.indexed().bySlug.values()];
  }

  /** The slug a meander holding `value` under `key` links to: none for zero or false; a letter's turning whatever its count. */
  public linkSlug(key: string, value: boolean | number): string | undefined {
    const definition = this.indexed().byKey.get(key);

    if (definition === undefined) throw new UnplacedAttributeError(key);
    if (value === false || value === 0) return undefined;
    if (definition.level === "value") return definition.slug;

    return this.valueSlug(definition, Number(value));
  }

  /** The number value a slug names; undefined for any other slug. */
  public valueDefinition(slug: string): AttributeDefinition | undefined {
    const { number = "", value = "" } =
      VALUE_SLUG_PATTERN.exec(slug)?.groups ?? {};
    const attribute = this.indexed().bySlug.get(number);

    if (attribute?.valueType !== "number") return undefined;

    // Only the spelling `linkSlug` writes, so no value has two slugs.
    const read = Number(value.replace("-", "."));

    return this.valueSlug(attribute, read) === slug
      ? this.valueOf(attribute, read)
      : undefined;
  }
}
