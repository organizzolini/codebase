import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";

import {
  COMPARISONS_SLUG,
  DECIMAL_SCALE,
  LETTER_KEY_PATTERN,
  LETTERS_SLUG,
  PATTERNS_SLUG,
  ROOT_ATTRIBUTE_KEYS,
  ROWS_SLUG,
  UnplacedAttributeError,
  VALUE_SLUG_PATTERN,
} from "./tag-definitions.constants";

import type { TagDefinition, TagKind } from "./tag-definitions.types";
import type { CharacteristicRecord } from "@codebase/meanderaw-db";

/**
 * Describes every attribute of a meander as a tag, from the characteristics catalog: its slug, its place in the graph, and the slug each value links to.
 */
@Injectable()
export class TagDefinitionsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CharacteristicsService)
    private readonly characteristicsService: CharacteristicsService,
  ) {}

  // 🔐 Private Fields

  /** Built from the catalog the first time it is asked for. */
  private index:
    | undefined
    | {
        byKey: ReadonlyMap<string, TagDefinition>;
        bySlug: ReadonlyMap<string, TagDefinition>;
      };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One catalog row's tag, beneath the group its category gives it. */
  private attribute(
    row: CharacteristicRecord,
    groups: Map<string, TagDefinition>,
  ): TagDefinition {
    const slug = _.kebabCase(row.key.replace(/^is(?=[A-Z])/u, ""));

    return this.define({
      documentationUrl: row.documentationUrl,
      formula: row.formula,
      key: row.key,
      kind: row.valueType === "boolean" ? "flag" : "number",
      name: row.name.replace(/^Is /u, ""),
      note: row.description,
      parent: this.parent(row, groups),
      slug,
    });
  }

  /** A definition with its path run on from its parent's. */
  private define(
    fields: Partial<TagDefinition> & {
      kind: TagKind;
      name: string;
      parent: TagDefinition | undefined;
      slug: string;
    },
  ): TagDefinition {
    const { parent, ...own } = fields;

    return {
      documentationUrl: null,
      formula: null,
      key: null,
      note: null,
      value: null,
      ...own,
      parentSlug: parent?.slug ?? null,
      path:
        parent === undefined ? fields.slug : `${parent.path}_${fields.slug}`,
    };
  }

  /** A group by its slug, made the first time it is asked for. */
  private group(
    groups: Map<string, TagDefinition>,
    slug: string,
    fields: { name: string; parent?: TagDefinition },
  ): TagDefinition {
    const { name, parent } = fields;
    const group =
      groups.get(slug) ?? this.define({ kind: "group", name, parent, slug });
    groups.set(slug, group);

    return group;
  }

  /** The catalog's tags with their groups, then `rows` and `columns`. */
  private indexed(): NonNullable<TagDefinitionsService["index"]> {
    if (this.index !== undefined) return this.index;

    const groups = new Map<string, TagDefinition>();
    // Each attribute beside the key a meander holds it under.
    const attributes = [
      ...this.characteristicsService
        .catalog()
        .map((row) => [row.key, this.attribute(row, groups)] as const),
      ...[ROWS_SLUG, "columns"].map(
        (slug) =>
          [
            slug,
            this.define({
              key: slug,
              kind: "number",
              name: _.startCase(slug),
              parent: undefined,
              slug,
            }),
          ] as const,
      ),
    ];
    const tags = [...groups.values(), ...attributes.map(([, tag]) => tag)];

    this.index = {
      byKey: new Map(attributes),
      bySlug: new Map(tags.map((definition) => [definition.slug, definition])),
    };

    return this.index;
  }

  /** The group a catalog row sits in; none for a root attribute. */
  private parent(
    row: CharacteristicRecord,
    groups: Map<string, TagDefinition>,
  ): TagDefinition | undefined {
    if (row.isPattern) {
      return this.group(groups, PATTERNS_SLUG, { name: "Patterns" });
    }
    if (row.category === "comparison") {
      return this.group(groups, COMPARISONS_SLUG, { name: "Comparisons" });
    }

    const { letter, script } = LETTER_KEY_PATTERN.exec(row.key)?.groups ?? {};

    if (letter !== undefined && script !== undefined) {
      const letters = this.group(groups, LETTERS_SLUG, { name: "Letters" });
      const scripts = this.group(groups, _.kebabCase(script), {
        name: script,
        parent: letters,
      });

      return this.group(
        groups,
        `${_.kebabCase(letter)}-${_.kebabCase(script)}`,
        { name: _.startCase(letter), parent: scripts },
      );
    }
    if (!ROOT_ATTRIBUTE_KEYS.has(row.key)) {
      throw new UnplacedAttributeError(row.key);
    }

    return undefined;
  }

  /** A value's slug, its point a `-`, since a slug holds no other mark. */
  private spelled(number: TagDefinition, value: number): string {
    return `${number.slug}-${String(value).replace(".", "-")}`;
  }

  /** A number's tag for one value already rounded. */
  private valueOf(number: TagDefinition, value: number): TagDefinition {
    return this.define({
      kind: "value",
      name: String(value),
      parent: number,
      slug: this.spelled(number, value),
      value,
    });
  }

  /** A number's value tag slug, rounded to four places; none for zero. */
  private valueSlug(number: TagDefinition, value: number): string | undefined {
    const rounded = Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE;

    return rounded === 0 ? undefined : this.spelled(number, rounded);
  }

  // 🌎 Public Methods

  /** Every group and attribute; value tags come from the values found. */
  public definitions(): readonly TagDefinition[] {
    return [...this.indexed().bySlug.values()];
  }

  /**
   * The slug a meander holding `value` under `key` links to: none for zero, false or a pattern, which pattern definitions link instead.
   */
  public linkSlug(key: string, value: boolean | number): string | undefined {
    const definition = this.indexed().byKey.get(key);

    if (definition === undefined) {
      throw new UnplacedAttributeError(key);
    }
    if (definition.parentSlug === PATTERNS_SLUG || value === false) {
      return undefined;
    }
    if (value === true) return definition.slug;

    return this.valueSlug(definition, value);
  }

  /** The value tag a slug names; undefined for any other slug. */
  public valueDefinition(slug: string): TagDefinition | undefined {
    const { number = "", value = "" } =
      VALUE_SLUG_PATTERN.exec(slug)?.groups ?? {};
    const attribute = this.indexed().bySlug.get(number);

    if (attribute?.kind !== "number") return undefined;

    // Only the spelling `linkSlug` writes, so no value has two slugs.
    const read = Number(value.replace("-", "."));

    return this.valueSlug(attribute, read) === slug
      ? this.valueOf(attribute, read)
      : undefined;
  }
}
