import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  InjectRepository,
  type Repository,
  WordLexeme,
} from "@codebase/lexico-db";

import { LexemesService } from "../../../lexemes/lexemes.service";
import { WORD_RELATIONS } from "../word-lookups/word-lookups.constants";

import { WordLexemeType } from "./word-lexeme.entities";

import type { WordLexemeRelationField } from "../../words.types";
import type { MappedFields } from "@codebase/interface";

/**
 * Service for finding word-lexeme links and mapping them to GraphQL types.
 */
@Injectable()
export class WordLexemesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(WordLexeme)
    private readonly wordLexemeRepository: Repository<WordLexeme>,
    @Inject(LexemesService) private readonly lexemesService: LexemesService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Finds word-lexeme links by their identifiers, each with its word joined
   * the way a word lookup joins it.
   */
  public async findWordLexemesByIds(ids: string[]): Promise<WordLexeme[]> {
    return this.wordLexemeRepository.find({
      relations: { word: WORD_RELATIONS },
      where: { id: In(ids) },
    });
  }

  /** Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type. */
  public toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType {
    return Object.assign(new WordLexemeType(), {
      ...this.graphqlServerService.toDeletableFields(wordLexeme),
      lexeme: this.graphqlServerService.mapRelation(
        wordLexeme.lexeme,
        (value) => this.lexemesService.toLexemeType(value),
      ),
    } satisfies MappedFields<WordLexemeType, WordLexemeRelationField>);
  }
}
