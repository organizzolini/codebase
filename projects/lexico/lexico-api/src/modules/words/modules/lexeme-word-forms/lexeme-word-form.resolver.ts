import { Inject } from "@nestjs/common";
import { Parent, ResolveField, Resolver } from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { LexemeType } from "../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";
import {
  LexemeWordFormConnectionType,
  type LexemeWordFormType,
} from "../word-queries/word-queries.entities";

import { LexemeWordFormLoader } from "./lexeme-word-form.loader";
import { LexemeWordFormsService } from "./lexeme-word-forms.service";

import type { Connection } from "@codebase/interface";

/**
 * Resolves the written words behind a lexeme's forms, which the lexeme type
 * leaves to a resolver so the dictionary and the word tables need not import
 * each other.
 */
@Resolver(() => LexemeType)
export class LexemeWordFormResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LexemeWordFormLoader)
    private readonly lexemeWordFormLoader: LexemeWordFormLoader,
    @Inject(LexemeWordFormsService)
    private readonly lexemeWordFormsService: LexemeWordFormsService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  // 🖋️ Mutations

  // 🔗 Relations

  /**
   * Resolves every written word that surfaces as one of this lexeme's forms,
   * batched into one query per request however many lexemes are returned.
   */
  @ResolveField(() => LexemeWordFormConnectionType, {
    description:
      "Every written word that surfaces as one of this lexeme's forms, such as the genitive singular of rosa written rosae.",
    name: "wordForms",
  })
  public async wordForms(
    @Parent() lexeme: LexemeType,
  ): Promise<Connection<LexemeWordFormType>> {
    const wordForms = await this.lexemeWordFormLoader.byLexemeId.load(
      lexeme.id,
    );
    const connection = this.graphqlServerService.mapRelationConnection(
      wordForms,
      (value) => this.lexemeWordFormsService.toLexemeWordFormType(value),
    );
    if (connection === undefined) {
      throw new Error(
        `Expected word forms to be loaded for lexeme ${lexeme.id}`,
      );
    }
    return connection;
  }
}
