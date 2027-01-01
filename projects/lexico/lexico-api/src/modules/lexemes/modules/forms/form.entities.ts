import { Field, ID, InterfaceType, ObjectType } from "@nestjs/graphql";

import type { FormDatabaseOnlyField } from "./forms.types";
import type { GraphQLObjectOf } from "@codebase/interface";
import type {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  Form,
  FormCase,
  FormDegree,
  FormGender,
  FormGerundCase,
  FormMood,
  FormNonFiniteTense,
  FormNumber,
  FormPerson,
  FormSupineCase,
  FormTense,
  FormVoice,
  GerundForm,
  InfinitiveForm,
  NominalForm,
  ParticipleForm,
  SupineForm,
} from "@codebase/lexico-db";

// 🧬 Entities

/**
 * One inflected form of a lexeme. Each kind of form is its own object type
 * implementing this interface, resolved by which class a form is mapped to.
 */
@InterfaceType("Form")
export abstract class FormType implements GraphQLObjectOf<
  Form,
  FormType,
  FormDatabaseOnlyField
> {
  @Field(() => ID)
  public id!: string;
}

/** A declined form of an adjective: gender, case, and number. */
@ObjectType("AdjectivalForm", { implements: FormType })
export class AdjectivalFormType
  extends FormType
  implements
    GraphQLObjectOf<AdjectivalForm, AdjectivalFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public case!: FormCase;

  @Field(() => String)
  public gender!: FormGender;

  @Field(() => String)
  public number!: FormNumber;
}

/** An adverb form at one degree of comparison. */
@ObjectType("AdverbForm", { implements: FormType })
export class AdverbFormType
  extends FormType
  implements GraphQLObjectOf<AdverbForm, AdverbFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public degree!: FormDegree;
}

/** A finite verb form: indicative, subjunctive, or imperative. */
@ObjectType("FiniteVerbForm", { implements: FormType })
export class FiniteVerbFormType
  extends FormType
  implements
    GraphQLObjectOf<FiniteVerbForm, FiniteVerbFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public mood!: FormMood;

  @Field(() => String)
  public number!: FormNumber;

  @Field(() => String)
  public person!: FormPerson;

  @Field(() => String)
  public tense!: FormTense;

  @Field(() => String)
  public voice!: FormVoice;
}

/** A gerund, the verbal noun, in one case. */
@ObjectType("GerundForm", { implements: FormType })
export class GerundFormType
  extends FormType
  implements GraphQLObjectOf<GerundForm, GerundFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public case!: FormGerundCase;
}

/** An infinitive in one voice and tense. */
@ObjectType("InfinitiveForm", { implements: FormType })
export class InfinitiveFormType
  extends FormType
  implements
    GraphQLObjectOf<InfinitiveForm, InfinitiveFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public tense!: FormNonFiniteTense;

  @Field(() => String)
  public voice!: FormVoice;
}

/** A declined form of a noun, pronoun, or determiner: case and number. */
@ObjectType("NominalForm", { implements: FormType })
export class NominalFormType
  extends FormType
  implements
    GraphQLObjectOf<NominalForm, NominalFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public case!: FormCase;

  @Field(() => String)
  public number!: FormNumber;
}

/** A participle in one voice and tense. */
@ObjectType("ParticipleForm", { implements: FormType })
export class ParticipleFormType
  extends FormType
  implements
    GraphQLObjectOf<ParticipleForm, ParticipleFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public tense!: FormNonFiniteTense;

  @Field(() => String)
  public voice!: FormVoice;
}

/** A supine, the verbal noun, in the accusative or ablative. */
@ObjectType("SupineForm", { implements: FormType })
export class SupineFormType
  extends FormType
  implements GraphQLObjectOf<SupineForm, SupineFormType, FormDatabaseOnlyField>
{
  @Field(() => String)
  public case!: FormSupineCase;
}
