import { Inject, Injectable } from "@nestjs/common";

import {
  InjectRepository,
  type Repository,
  WordForm,
} from "@codebase/lexico-db";

import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { LexemeWordFormType } from "../word-queries/word-queries.entities";

/** Finds word-form links of lexemes and maps them to lexeme word-form GraphQL types. */
@Injectable()
export class LexemeWordFormsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(WordForm)
    private readonly wordFormRepository: Repository<WordForm>,
    @Inject(FormsService) private readonly formsService: FormsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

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
}
