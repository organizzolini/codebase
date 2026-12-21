import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";
import {
  In,
  InjectRepository,
  type Repository,
  WordForm,
} from "@codebase/lexico-db";

import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { WORD_RELATIONS } from "../word-lookups/word-lookups.constants";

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
