import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  InjectRepository,
  Lexeme,
  PrincipalPart,
  Pronunciation,
  type Repository,
  Translation,
} from "@codebase/lexico-db";

import { FormsService } from "./modules/forms/forms.service";
import { InflectionsService } from "./modules/inflections/inflections.service";
import { PrincipalPartType } from "./modules/lexeme-details/principal-part.entities";
import { PronunciationType } from "./modules/lexeme-details/pronunciation.entities";
import { TranslationType } from "./modules/lexeme-details/translation.entities";
import { LexemeType } from "./modules/lexeme-queries/lexeme.entities";

import type { LexemeRelationField } from "./lexemes.types";
import type { GraphQLFields, MappedFields } from "@codebase/interface";

/**
 * Service providing dictionary lexeme lookup queries.
 */
@Injectable()
export class LexemesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(FormsService) private readonly formsService: FormsService,
    @Inject(InflectionsService)
    private readonly inflectionsService: InflectionsService,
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
        (value) => this.toPrincipalPartType(value),
      ),
      pronunciations: this.graphqlServerService.mapNullableRelationConnection(
        lexeme.pronunciations,
        (value) => this.toPronunciationType(value),
      ),
      translations: this.graphqlServerService.mapNullableRelationConnection(
        lexeme.translations,
        (value) => this.toTranslationType(value),
      ),
    };
  }

  /**
   * Finds a single lexeme by its unique identifier, with relations eagerly joined.
   */
  public async findById(id: string): Promise<Lexeme | null> {
    return this.lexemeRepository.findOne({
      relations: {
        forms: true,
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { id },
    });
  }

  /**
   * Finds multiple lexemes by their unique identifiers, with relations eagerly joined.
   */
  public async findByIds(ids: string[]): Promise<Lexeme[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.lexemeRepository.find({
      relations: {
        forms: true,
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { id: In(ids) },
    });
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

  // 🌎 Public Methods
}
