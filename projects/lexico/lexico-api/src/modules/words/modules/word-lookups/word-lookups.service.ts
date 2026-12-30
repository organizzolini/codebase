import { Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  type Repository,
  Word,
} from "@codebase/lexico-db";

import { WORD_RELATIONS } from "./word-lookups.constants";

/** Queries surface Latin words, each with its forms and lexemes. */
@Injectable()
export class WordLookupsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Word)
    private readonly wordRepository: Repository<Word>,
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
}
