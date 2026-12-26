import { GraphQLError } from "graphql";

import {
  ATTRIBUTE_ROWS,
  DICTIONARY_ATTRIBUTES,
  OTHER_HEADING,
} from "../attributes/attributes.constants";

import type { DictionaryOptionDefinition } from "../attributes/attributes.types";

// 🌎 Public Functions

/** An error that blames the query. */
export function badInput(message: string): GraphQLError {
  return new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
}

/** The options a heading of an attribute may name, `other` last. */
export function headingOptionsOf(
  attribute: string,
): readonly DictionaryOptionDefinition[] {
  const options = DICTIONARY_ATTRIBUTES.find(
    ({ slug }) => slug === attribute,
  )?.options;

  return options ? [...options, OTHER_HEADING] : [];
}

/** A NOT_FOUND error naming what nothing is called. */
export function notFound(kind: string, name: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${name}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

/** A known slug used wrongly is bad input; an unknown one is `missing`. */
export function refusalOf(
  slug: string,
  misuse: string,
  missing: GraphQLError,
): GraphQLError {
  const isKnown =
    slug === OTHER_HEADING.slug ||
    ATTRIBUTE_ROWS.some((row) => row.slug === slug);

  return isKnown ? badInput(misuse) : missing;
}

// 🔏 Private Functions
