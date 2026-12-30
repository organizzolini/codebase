import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import { FormsService } from "./modules/forms/forms.service";
import { InflectionsService } from "./modules/inflections/inflections.service";
import { LexemeDetailsService } from "./modules/lexeme-details/lexeme-details.service";
import { LexemeType } from "./modules/lexeme-queries/lexeme-queries.entities";
import { LexemeQueriesService } from "./modules/lexeme-queries/lexeme-queries.service";

import type { LexemeRelationField } from "./modules/lexeme-queries/lexeme-queries.types";
import type { MappedFields } from "@codebase/interface";
import type { Lexeme } from "@codebase/lexico-db";

/**
 * Service providing dictionary lexeme lookup queries.
 */
@Injectable()
export class LexemesService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LexemeQueriesService)
    private readonly lexemeQueriesService: LexemeQueriesService,
    @Inject(FormsService) private readonly formsService: FormsService,
    @Inject(InflectionsService)
    private readonly inflectionsService: InflectionsService,
    @Inject(LexemeDetailsService)
    private readonly lexemeDetailsService: LexemeDetailsService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Maps each relation a lexeme loaded to its GraphQL type. */
  private toLexemeRelations(
    lexeme: Lexeme,
  ): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> {
    return {
      forms: this.graphqlServerService.mapRelationConnection(
        lexeme.forms,
        (value) => this.formsService.toFormType(value),
      ),
      inflection: this.graphqlServerService.mapNullableRelation(
        lexeme.inflection,
        (value) => this.inflectionsService.toInflectionType(value),
      ),
      principalParts: this.graphqlServerService.mapRelationConnection(
        lexeme.principalParts,
        (value) => this.lexemeDetailsService.toPrincipalPartType(value),
      ),
      pronunciations: this.graphqlServerService.mapNullableRelationConnection(
        lexeme.pronunciations,
        (value) => this.lexemeDetailsService.toPronunciationType(value),
      ),
      translations: this.graphqlServerService.mapNullableRelationConnection(
        lexeme.translations,
        (value) => this.lexemeDetailsService.toTranslationType(value),
      ),
    };
  }

  // 🌎 Public Methods

  /**
   * Finds a single lexeme by its unique identifier, with relations eagerly joined.
   */
  public async findById(id: string): Promise<Lexeme | null> {
    return this.lexemeQueriesService.findById(id);
  }

  /**
   * Finds multiple lexemes by their unique identifiers, with relations eagerly joined.
   */
  public async findByIds(ids: string[]): Promise<Lexeme[]> {
    return this.lexemeQueriesService.findByIds(ids);
  }

  /** Maps a lexeme entity, and each relation it loaded, to its GraphQL type. */
  public toLexemeType(lexeme: Lexeme): LexemeType {
    return Object.assign(new LexemeType(), {
      ...this.graphqlServerService.toDeletableFields(lexeme),
      disambiguator: lexeme.disambiguator,
      etymology: lexeme.etymology,
      lemma: lexeme.lemma,
      partOfSpeech: lexeme.partOfSpeech,
      ...this.toLexemeRelations(lexeme),
    } satisfies MappedFields<LexemeType, LexemeRelationField>);
  }
}
