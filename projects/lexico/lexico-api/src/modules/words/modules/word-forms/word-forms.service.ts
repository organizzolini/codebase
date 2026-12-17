import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  InjectRepository,
  type Repository,
  WordForm,
} from "@codebase/lexico-db";

import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { WORD_RELATIONS } from "../../words.constants";

import { LexemeWordFormType } from "./lexeme-word-form.entities";
import { WordFormType } from "./word-form.entities";

import type { WordFormRelationField } from "../../words.types";
import type { MappedFields } from "@codebase/interface";

/**
 * Service for finding word-form links and mapping them to GraphQL types.
 */
@Injectable()
export class WordFormsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(WordForm)
    private readonly wordFormRepository: Repository<WordForm>,
    @Inject(FormsService) private readonly formsService: FormsService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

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
}
