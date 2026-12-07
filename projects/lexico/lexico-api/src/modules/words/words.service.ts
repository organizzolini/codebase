import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  InjectRepository,
  type Repository,
  Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { LexemesService } from "../lexemes/lexemes.service";
import { FormsService } from "../lexemes/modules/forms/forms.service";

import { LexemeWordFormType } from "./modules/word-forms/lexeme-word-form.entities";
import { WordFormType } from "./modules/word-forms/word-form.entities";
import { WordLexemeType } from "./modules/word-lexemes/word-lexeme.entities";
import { WordType } from "./modules/word-queries/word.entities";
import { WORD_RELATIONS } from "./words.constants";

import type {
  WordFormRelationField,
  WordLexemeRelationField,
  WordRelationField,
} from "./words.types";
import type { MappedFields } from "@codebase/interface";

/**
 * Service for resolving surface Latin words and their lexical/morphological mapping.
 */
@Injectable()
export class WordsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Word)
    private readonly wordRepository: Repository<Word>,
    @InjectRepository(WordForm)
    private readonly wordFormRepository: Repository<WordForm>,
    @InjectRepository(WordLexeme)
    private readonly wordLexemeRepository: Repository<WordLexeme>,
    @Inject(LexemesService) private readonly lexemesService: LexemesService,
    @Inject(FormsService) private readonly formsService: FormsService,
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
    return this.wordRepository.findOne({
      relations: WORD_RELATIONS,
      where: { data },
    });
  }

  /**
   * Returns multiple surface words in the input order, each once, omitting
   * any spelling no word has.
   */
  public async findByDataList(data: string[]): Promise<Word[]> {
    if (data.length === 0) {
      return [];
    }

    const words = await this.wordRepository.find({
      relations: WORD_RELATIONS,
      where: { data: In(data) },
    });

    const wordsByData = new Map(words.map((word) => [word.data, word]));
    return [...new Set(data)].flatMap((entry) => wordsByData.get(entry) ?? []);
  }

  /**
   * Finds all stored word rows by their identifiers.
   */
  public async findByIds(ids: string[]): Promise<Word[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.wordRepository.find({
      relations: WORD_RELATIONS,
      where: { id: In(ids) },
    });
  }

  /**
   * Returns all word-form rows for a given word identifier.
   */
  public async findFormRowsByWordId(wordId: string): Promise<WordForm[]> {
    return this.wordFormRepository.find({
      relations: { form: true, word: true },
      where: { word: { id: wordId } },
    });
  }

  /**
   * Returns every morphological form linked to the given word surface.
   */
  public async findFormsByData(data: string): Promise<WordForm[]> {
    const foundWord = await this.findByData(data);
    return foundWord?.wordForms ?? [];
  }

  /**
   * Returns the word-lexeme junction rows for the given surface word.
   */
  public async findLexemeLinksByData(data: string): Promise<WordLexeme[]> {
    const foundWord = await this.findByData(data);
    return foundWord?.wordLexemes ?? [];
  }

  /**
   * Returns all word-lexeme rows for a given word identifier.
   */
  public async findLexemeRowsByWordId(wordId: string): Promise<WordLexeme[]> {
    return this.wordLexemeRepository.find({
      relations: { lexeme: true, word: true },
      where: { word: { id: wordId } },
    });
  }

  /**
   * Finds word-form links by their identifiers, each with its word joined the
   * way a word lookup joins it.
   */
  public async findWordFormsByIds(ids: string[]): Promise<WordForm[]> {
    return this.wordFormRepository.find({
      relations: { word: WORD_RELATIONS },
      where: { id: In(ids) },
    });
  }

  /**
   * Finds the word-form links of the given lexemes in one query, skipping soft-deleted words and forms. Each form's lexeme is reduced to its id.
   */
  public async findWordFormsByLexemeIds(
    lexemeIds: readonly string[],
  ): Promise<WordForm[]> {
    if (lexemeIds.length === 0) {
      return [];
    }

    return this.wordFormRepository
      .createQueryBuilder("wordForm")
      .innerJoinAndSelect("wordForm.form", "form")
      .innerJoin("form.lexeme", "lexeme")
      .addSelect("lexeme.id")
      .innerJoinAndSelect("wordForm.word", "word")
      .where("lexeme.id IN (:...lexemeIds)", { lexemeIds: [...lexemeIds] })
      .orderBy("word.data", "ASC")
      .getMany();
  }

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

  /**
   * Maps a word-form link, with its form and word joined, to the type a lexeme
   * exposes it as.
   */
  public toLexemeWordFormType(wordForm: WordForm): LexemeWordFormType {
    return Object.assign(new LexemeWordFormType(), {
      form: this.formsService.toFormType(wordForm.form),
      id: wordForm.id,
      word: wordForm.word.data,
    });
  }

  /** Maps a word-form link, and the form it loaded, to its GraphQL type. */
  public toWordFormType(wordForm: WordForm): WordFormType {
    return Object.assign(new WordFormType(), {
      ...this.graphqlServerService.toDeletableFields(wordForm),
      form: this.graphqlServerService.mapRelation(wordForm.form, (value) =>
        this.formsService.toFormType(value),
      ),
    } satisfies MappedFields<WordFormType, WordFormRelationField>);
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

  /** Maps a word, and each link it loaded, to its GraphQL type. */
  public toWordType(word: Word): WordType {
    return Object.assign(new WordType(), {
      ...this.graphqlServerService.toDeletableFields(word),
      data: word.data,
      wordForms: this.graphqlServerService.mapRelationConnection(
        word.wordForms,
        (value) => this.toWordFormType(value),
      ),
      wordLexemes: this.graphqlServerService.mapRelationConnection(
        word.wordLexemes,
        (value) => this.toWordLexemeType(value),
      ),
    } satisfies MappedFields<WordType, WordRelationField>);
  }
}
