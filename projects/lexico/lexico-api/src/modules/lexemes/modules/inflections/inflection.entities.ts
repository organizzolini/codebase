import { Field, ID, InterfaceType, ObjectType } from "@nestjs/graphql";

import type { InflectionDatabaseOnlyField } from "./inflections.types";
import type { GraphQLObjectOf } from "@codebase/interface";
import type {
  AdjectiveDeclension,
  AdjectiveDegree,
  AdjectiveInflection,
  AdverbDegree,
  AdverbFunctionType,
  AdverbInflection,
  Inflection,
  NounDeclension,
  NounGender,
  NounInflection,
  PrepositionCase,
  PrepositionInflection,
  UninflectedInflection,
  VerbConjugation,
  VerbInflection,
} from "@codebase/lexico-db";

// 🧬 Entities

/**
 * How a lexeme inflects. Each part of speech's inflection is its own object
 * type implementing this interface, resolved by which class it is mapped to.
 */
@InterfaceType("Inflection")
export abstract class InflectionType implements GraphQLObjectOf<
  Inflection,
  InflectionType,
  InflectionDatabaseOnlyField
> {
  @Field(() => ID)
  public id!: string;
}

/** How an adjective inflects: its declension and degree. */
@ObjectType("AdjectiveInflection", { implements: InflectionType })
export class AdjectiveInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      AdjectiveInflection,
      AdjectiveInflectionType,
      InflectionDatabaseOnlyField
    >
{
  @Field(() => String)
  public declension!: AdjectiveDeclension;

  @Field(() => String)
  public degree!: AdjectiveDegree;
}

/** How an adverb inflects: its function and degree. */
@ObjectType("AdverbInflection", { implements: InflectionType })
export class AdverbInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      AdverbInflection,
      AdverbInflectionType,
      InflectionDatabaseOnlyField
    >
{
  @Field(() => String)
  public adverbType!: AdverbFunctionType;

  @Field(() => String)
  public degree!: AdverbDegree;
}

/** How a noun inflects: its declension and gender. */
@ObjectType("NounInflection", { implements: InflectionType })
export class NounInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      NounInflection,
      NounInflectionType,
      InflectionDatabaseOnlyField
    >
{
  @Field(() => String)
  public declension!: NounDeclension;

  @Field(() => String)
  public gender!: NounGender;
}

/** The case a preposition governs. */
@ObjectType("PrepositionInflection", { implements: InflectionType })
export class PrepositionInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      PrepositionInflection,
      PrepositionInflectionType,
      InflectionDatabaseOnlyField
    >
{
  @Field(() => String)
  public case!: PrepositionCase;

  @Field(() => String, { nullable: true })
  public other!: string | undefined;
}

/** The marker for a lexeme that does not inflect. */
@ObjectType("UninflectedInflection", { implements: InflectionType })
export class UninflectedInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      UninflectedInflection,
      UninflectedInflectionType,
      InflectionDatabaseOnlyField
    > {}

/** How a verb inflects: its conjugation. */
@ObjectType("VerbInflection", { implements: InflectionType })
export class VerbInflectionType
  extends InflectionType
  implements
    GraphQLObjectOf<
      VerbInflection,
      VerbInflectionType,
      InflectionDatabaseOnlyField
    >
{
  @Field(() => String)
  public conjugation!: VerbConjugation;

  @Field(() => String, { nullable: true })
  public other!: string | undefined;
}
