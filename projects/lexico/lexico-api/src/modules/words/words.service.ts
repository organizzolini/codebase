import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import { WordFormsService } from "./modules/word-forms/word-forms.service";
import { WordLexemesService } from "./modules/word-lexemes/word-lexemes.service";
import { WordLookupsService } from "./modules/word-lookups/word-lookups.service";
import { WordType } from "./modules/word-queries/word-queries.entities";

import type { WordRelationField } from "./words.types";
import type { MappedFields } from "@codebase/interface";
import type { Word, WordForm, WordLexeme } from "@codebase/lexico-db";

/**
 * Service for resolving surface Latin words and their lexical/morphological mapping.
 */
@Injectable()
export class WordsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(WordLookupsService)
    private readonly wordLookupsService: WordLookupsService,
    @Inject(WordFormsService)
    private readonly wordFormsService: WordFormsService,
    @Inject(WordLexemesService)
    private readonly wordLexemesService: WordLexemesService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Returns a single surface word and all of its morphological and lexical links.
   */
  public async findByData(data: string): Promise<null | Word> {
    return this.wordLookupsService.findByData(data);
  }

  /**
   * Returns multiple surface words in the input order, each once, omitting
   * any spelling no word has.
   */
  public async findByDataList(data: string[]): Promise<Word[]> {
    return this.wordLookupsService.findByDataList(data);
  }

  /**
   * Finds all stored word rows by their identifiers.
   */
  public async findByIds(ids: string[]): Promise<Word[]> {
    return this.wordLookupsService.findByIds(ids);
  }

  /**
   * Returns all word-form rows for a given word identifier.
   */
  public async findFormRowsByWordId(wordId: string): Promise<WordForm[]> {
    return this.wordLookupsService.findFormRowsByWordId(wordId);
  }

  /**
   * Returns every morphological form linked to the given word surface.
   */
  public async findFormsByData(data: string): Promise<WordForm[]> {
    return this.wordLookupsService.findFormsByData(data);
  }

  /**
   * Returns the word-lexeme junction rows for the given surface word.
   */
  public async findLexemeLinksByData(data: string): Promise<WordLexeme[]> {
    return this.wordLookupsService.findLexemeLinksByData(data);
  }

  /**
   * Returns all word-lexeme rows for a given word identifier.
   */
  public async findLexemeRowsByWordId(wordId: string): Promise<WordLexeme[]> {
    return this.wordLookupsService.findLexemeRowsByWordId(wordId);
  }

  /** Maps a word, and each link it loaded, to its GraphQL type. */
  public toWordType(word: Word): WordType {
    return Object.assign(new WordType(), {
      ...this.graphqlServerService.toDeletableFields(word),
      data: word.data,
      wordForms: this.graphqlServerService.mapRelationConnection(
        word.wordForms,
        (value) => this.wordFormsService.toWordFormType(value),
      ),
      wordLexemes: this.graphqlServerService.mapRelationConnection(
        word.wordLexemes,
        (value) => this.wordLexemesService.toWordLexemeType(value),
      ),
    } satisfies MappedFields<WordType, WordRelationField>);
  }
}
