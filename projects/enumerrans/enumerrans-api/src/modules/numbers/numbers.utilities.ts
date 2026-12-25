import { childrenOf, FIELDS, TAGS } from "@codebase/enumerrans-core";
import { AttributeValueType } from "@codebase/interface/attributes";

import { ATTRIBUTE_DEFINITIONS } from "../attributes/attributes.constants";
import { isKnown, notFound } from "../requests/requests.utilities";

import type {
  FieldDefinition,
  QueryRequest,
  TagSelection,
} from "../requests/requests.types";
import type { NumberFieldEntity } from "./numbers.entities";
import type { GraphQLData } from "@codebase/interface";

// 🌎 Public Functions

/** The fields named, in the catalog's order; all of them when none are named. @throws a NOT_FOUND error for an unknown slug. */
export function fieldsOf(
  slugs: readonly string[] | undefined,
): readonly FieldDefinition[] {
  if (slugs === undefined) {
    return FIELDS;
  }

  for (const slug of slugs) {
    if (!FIELDS.some((field) => field.slug === slug)) {
      throw notFound(slug, "field");
    }
  }

  return FIELDS.filter(({ slug }) => slugs.includes(slug));
}

/** The fields of a row, as slug and value. */
export function fieldValuesOf(
  row: Readonly<Record<string, unknown>>,
  fields: readonly FieldDefinition[],
): GraphQLData<NumberFieldEntity>[] {
  return fields.map(({ column, slug }) => {
    const value = row[column];

    return { slug, value: value === null ? null : Number(value) };
  });
}

/**
 * The selected attributes as field and tag slugs, each joining its kind.
 * @throws NOT_FOUND for an unknown slug, or RangeError for one not selectable.
 */
export function selectionOf(selecting: QueryRequest["selecting"]): {
  fields?: string[];
  tags?: string[];
} {
  if (selecting === undefined) {
    return {};
  }

  const fields: string[] = [];
  const tags: string[] = [];

  for (const attribute of selecting.attributes) {
    const row = ATTRIBUTE_DEFINITIONS.find(({ slug }) => slug === attribute);

    if (row?.isSelectable !== true) {
      throw isKnown(attribute)
        ? new RangeError(`${attribute} cannot be selected.`)
        : notFound(attribute, "selectable attribute");
    }
    const kind = row.valueType === AttributeValueType.NUMBER ? fields : tags;
    kind.push(attribute);
  }

  return { fields, tags };
}

/**
 * The named tags a number may carry, or all, and each named branch's children.
 * @throws a NOT_FOUND error for an unlisted slug.
 */
export function tagsOf(slugs: readonly string[] | undefined): TagSelection {
  const named = (slugs ?? []).map((slug) => {
    const tag = TAGS.find((candidate) => candidate.slug === slug);
    if (tag === undefined) throw notFound(slug, "tag");

    return tag;
  });

  return {
    carried: slugs === undefined ? null : [...slugs],
    children: named
      .filter(({ isSelectable }) => isSelectable)
      .flatMap(({ slug }) => childrenOf(slug)),
  };
}

// 🔏 Private Functions
