import { Field, ObjectType } from "@nestjs/graphql";

import { DeletableType } from "../../../../deletable.entities";
import { FormType } from "../../../lexemes/modules/forms/form.entities";

import type {
  WordFormRelationField,
  WordFormResolvedField,
} from "../../words.types";
import type { GraphQLObjectOf, Related } from "@codebase/interface";
import type { WordForm } from "@codebase/lexico-db";

// 🧬 Entities

/** Links a written word to one morphological form it can surface as. */
@ObjectType("WordForm")
export class WordFormType
  extends DeletableType
  implements
    GraphQLObjectOf<
      WordForm,
      WordFormType,
      never,
      WordFormRelationField,
      WordFormResolvedField
    >
{
  /** The morphological form side of the link. */
  @Field(() => FormType)
  public form!: Related<FormType>;
}
