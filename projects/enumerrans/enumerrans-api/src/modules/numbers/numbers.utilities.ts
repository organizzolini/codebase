import { FIELDS, TAGS } from "@codebase/enumerrans-core";

import { notFound } from "../requests/requests.utilities";

import type {
  BitmapRequest,
  FieldDefinition,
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
 * The selection as field and tag slugs, each attribute joining its kind.
 * @throws a NOT_FOUND error for an attribute that is neither.
 */
export function selectionOf(selecting: BitmapRequest["selecting"]): {
  fields?: string[];
  tags?: string[];
} {
  if (selecting === undefined) {
    return {};
  }

  const fields = [...selecting.fields];
  const tags = [...selecting.tags];

  for (const attribute of selecting.attributes ?? []) {
    if (FIELDS.some(({ slug }) => slug === attribute)) {
      fields.push(attribute);
    } else if (TAGS.some(({ slug }) => slug === attribute)) {
      tags.push(attribute);
    } else {
      throw notFound(attribute, "selectable attribute");
    }
  }

  return { fields, tags };
}

/** The tags named; undefined, meaning all, when none are asked for. @throws a NOT_FOUND error for an unknown slug. */
export function tagsOf(
  slugs: readonly string[] | undefined,
): ReadonlySet<string> | undefined {
  for (const slug of slugs ?? []) {
    if (!TAGS.some((tag) => tag.slug === slug)) {
      throw notFound(slug, "tag");
    }
  }

  return slugs === undefined ? undefined : new Set(slugs);
}

// 🔏 Private Functions
