import { describe, expectTypeOf, it } from "vitest";

import type { FormType } from "../forms/form.entities";
import type { InflectionType } from "../inflections/inflection.entities";
import type {
  PronunciationType,
  TranslationType,
} from "../lexeme-details/lexeme-details.entities";
import type { TranslationDatabaseOnlyField } from "../lexeme-details/lexeme-details.types";
import type { LexemeType } from "./lexeme-queries.entities";
import type {
  LexemeDatabaseOnlyField,
  LexemeRelationField,
} from "./lexeme-queries.types";
import type {
  GraphQLFields,
  GraphQLObjectOf,
  GraphQLObjectViolations,
  RelationKey,
} from "@codebase/interface";
import type {
  Inflection,
  Lexeme,
  PrincipalPart,
  Pronunciation,
  Translation,
} from "@codebase/lexico-db";

/** `LexemeType` with its `forms` and `inflection` retyped as one non-null row. */
type LexemeTypeWithSingleRelations = Omit<
  LexemeType,
  "forms" | "inflection"
> & { forms: FormType; inflection: InflectionType };

/** `Lexeme` with a column added that no GraphQL type has decided on. */
type LexemeWithNewColumn = Lexeme & { register: string };

/** `Lexeme` with its `lemma` column retyped from text to a number. */
type LexemeWithNumericLemma = Omit<Lexeme, "lemma"> & { lemma: number };

/** `Pronunciation` with its required `variant` column made nullable. */
type PronunciationWithNullableVariant = Omit<Pronunciation, "variant"> & {
  variant: null | Pronunciation["variant"];
};

/** `TranslationType` declaring a field `Translation` has no column for. */
type TranslationTypeWithLanguage = TranslationType & { language: string };

/**
 * Each case below is a change that must fail `lexico-api`'s typecheck: the
 * GraphQL class stays as it is, and the shape it implements no longer
 * matches. The assertions are type-level, so the typecheck is the test.
 */
describe("graphql object shape suite", () => {
  it("accepts a GraphQL type exactly as it is declared", () => {
    expectTypeOf<LexemeType>().toExtend<
      GraphQLObjectOf<
        Lexeme,
        LexemeType,
        LexemeDatabaseOnlyField,
        LexemeRelationField
      >
    >();
    expectTypeOf<
      GraphQLObjectViolations<
        Lexeme,
        LexemeType,
        LexemeDatabaseOnlyField,
        LexemeRelationField
      >
    >().toBeNever();
  });

  it("rejects a GraphQL type once a database-only or resolved exclusion is removed", () => {
    expectTypeOf<
      GraphQLObjectViolations<
        Lexeme,
        LexemeType,
        Exclude<LexemeDatabaseOnlyField, "wordLexemes">,
        LexemeRelationField
      >
    >().toEqualTypeOf<{ missingFields: "wordLexemes" }>();
    expectTypeOf<LexemeType>().not.toExtend<
      GraphQLObjectOf<
        Lexeme,
        LexemeType,
        Exclude<LexemeDatabaseOnlyField, "wordLexemes">,
        LexemeRelationField
      >
    >();

    expectTypeOf<
      GraphQLObjectViolations<Translation, TranslationType, "lexeme">
    >().toEqualTypeOf<{ missingFields: "translationFullTextSearch" }>();
    expectTypeOf<TranslationType>().not.toExtend<
      GraphQLObjectOf<Translation, TranslationType, "lexeme">
    >();
  });

  it("rejects a GraphQL type once its entity column is retyped", () => {
    expectTypeOf<LexemeType>().not.toExtend<
      GraphQLObjectOf<
        LexemeWithNumericLemma,
        LexemeType,
        LexemeDatabaseOnlyField,
        LexemeRelationField
      >
    >();
    expectTypeOf<
      GraphQLObjectViolations<
        PronunciationWithNullableVariant,
        PronunciationType,
        "lexeme"
      >
    >().toEqualTypeOf<{ retypedFields: "variant" }>();
    expectTypeOf<PronunciationType>().not.toExtend<
      GraphQLObjectOf<
        PronunciationWithNullableVariant,
        PronunciationType,
        "lexeme"
      >
    >();
  });

  it("rejects a GraphQL type once its entity gains an undecided column", () => {
    expectTypeOf<
      GraphQLObjectViolations<
        LexemeWithNewColumn,
        LexemeType,
        LexemeDatabaseOnlyField,
        LexemeRelationField
      >
    >().toEqualTypeOf<{ missingFields: "register" }>();
  });

  it("rejects a relation retyped with a different cardinality or nullability", () => {
    expectTypeOf<
      GraphQLObjectViolations<
        Lexeme,
        LexemeTypeWithSingleRelations,
        LexemeDatabaseOnlyField,
        LexemeRelationField
      >
    >().toEqualTypeOf<{ mismatchedRelations: "forms" | "inflection" }>();
  });

  it("rejects a GraphQL type declaring a field its entity lacks", () => {
    expectTypeOf<
      GraphQLObjectViolations<
        Translation,
        TranslationTypeWithLanguage,
        TranslationDatabaseOnlyField
      >
    >().toEqualTypeOf<{ extraFields: "language" }>();
  });

  it("treats an entity's active-record methods as no fields", () => {
    expectTypeOf<keyof GraphQLFields<Inflection>>().toEqualTypeOf<
      "id" | "lexeme"
    >();
  });

  it("accepts only a field holding related rows as a relation", () => {
    expectTypeOf<LexemeRelationField>().toExtend<
      RelationKey<Lexeme, LexemeDatabaseOnlyField>
    >();
    expectTypeOf<"lemma">().not.toExtend<
      RelationKey<Lexeme, LexemeDatabaseOnlyField>
    >();
    expectTypeOf<"createdAt">().not.toExtend<
      RelationKey<Lexeme, LexemeDatabaseOnlyField>
    >();
    expectTypeOf<"text">().not.toExtend<RelationKey<PrincipalPart, "lexeme">>();
  });
});
