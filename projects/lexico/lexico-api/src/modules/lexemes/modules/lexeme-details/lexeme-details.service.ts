import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import {
  PrincipalPartType,
  PronunciationType,
  TranslationType,
} from "./lexeme-details.entities";

import type { GraphQLFields } from "@codebase/interface";
import type {
  PrincipalPart,
  Pronunciation,
  Translation,
} from "@codebase/lexico-db";

/** Maps lexeme principal parts, pronunciations, and translations to GraphQL types. */
@Injectable()
export class LexemeDetailsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Maps a principal part entity to its GraphQL type. */
  public toPrincipalPartType(principalPart: PrincipalPart): PrincipalPartType {
    return Object.assign(new PrincipalPartType(), {
      ...this.graphqlServerService.toDeletableFields(principalPart),
      name: principalPart.name,
      text: principalPart.text,
    } satisfies GraphQLFields<PrincipalPartType>);
  }

  /** Maps a pronunciation entity to its GraphQL type. */
  public toPronunciationType(pronunciation: Pronunciation): PronunciationType {
    return Object.assign(new PronunciationType(), {
      ...this.graphqlServerService.toDeletableFields(pronunciation),
      phonemes: pronunciation.phonemes,
      phonemic: pronunciation.phonemic,
      phonetic: pronunciation.phonetic,
      variant: pronunciation.variant,
    } satisfies GraphQLFields<PronunciationType>);
  }

  /** Maps a translation entity to its GraphQL type. */
  public toTranslationType(translation: Translation): TranslationType {
    return Object.assign(new TranslationType(), {
      ...this.graphqlServerService.toDeletableFields(translation),
      data: translation.data,
    } satisfies GraphQLFields<TranslationType>);
  }
}
