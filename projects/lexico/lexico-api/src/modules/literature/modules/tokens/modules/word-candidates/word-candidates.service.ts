import { Injectable } from "@nestjs/common";

import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  type Form,
  GerundForm,
  InfinitiveForm,
  InjectRepository,
  NominalForm,
  ParticipleForm,
  type Repository,
  SupineForm,
  Token,
  type Word,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { WordCandidateType } from "./word-candidates.entities";

/**
 * Service resolving the readings of a clicked token through its stored link to its word.
 */
@Injectable()
export class WordCandidatesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    @InjectRepository(WordForm)
    private readonly wordFormRepository: Repository<WordForm>,
    @InjectRepository(WordLexeme)
    private readonly wordLexemeRepository: Repository<WordLexeme>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Describes a form the way a grammar book words it, such as "ablative
   * singular" or "present indicative active third singular".
   */
  private describeForm(form: Form): string {
    if (form instanceof NominalForm) {
      return `${form.case} ${form.number}`;
    }
    if (form instanceof AdjectivalForm) {
      return `${form.gender} ${form.case} ${form.number}`;
    }
    if (form instanceof FiniteVerbForm) {
      return `${form.tense} ${form.mood} ${form.voice} ${form.person} ${form.number}`;
    }
    return this.describeVerbalForm(form);
  }

  /** Describes the non-finite verb forms, gerunds, supines, and adverbs. */
  private describeVerbalForm(form: Form): string {
    if (form instanceof ParticipleForm) {
      return `${form.tense} ${form.voice} participle`;
    }
    if (form instanceof InfinitiveForm) {
      return `${form.tense} ${form.voice} infinitive`;
    }
    if (form instanceof GerundForm) {
      return `${form.case} gerund`;
    }
    if (form instanceof SupineForm) {
      return `${form.case} supine`;
    }
    if (form instanceof AdverbForm) {
      return `${form.degree} adverb`;
    }
    throw new Error(`Cannot describe a ${form.constructor.name}`);
  }

  /** Finds the word a token is linked to; none for a missing, punctuation, or unlinked token. */
  private async findWordForToken(tokenId: string): Promise<null | Word> {
    const token = await this.tokenRepository.findOne({
      relations: { word: true },
      where: { id: tokenId },
    });
    return !token || token.isPunctuation ? null : (token.word ?? null);
  }

  // 🌎 Public Methods

  /** Lists every reading of a token's word, forms first and then headwords, or none when it has no word. */
  public async findCandidatesForToken(
    tokenId: string,
  ): Promise<WordCandidateType[]> {
    const wordForms = await this.findWordFormsForToken(tokenId);
    const wordLexemes = await this.findWordLexemesForToken(tokenId);
    return [
      ...this.toWordCandidates(wordForms),
      ...this.toHeadwordCandidates(wordLexemes, wordForms),
    ];
  }

  /** Returns a token's word-form links with each form's lexeme and translations, in stored order; none for a missing, punctuation or wordless token. */
  public async findWordFormsForToken(tokenId: string): Promise<WordForm[]> {
    const word = await this.findWordForToken(tokenId);
    if (!word) return [];

    return this.wordFormRepository.find({
      order: { form: { lexeme: { translations: { id: "ASC" } } }, id: "ASC" },
      relations: { form: { lexeme: { translations: true } } },
      where: { word: { id: word.id } },
    });
  }

  /** Returns the lexemes a token's word is the headword of, with translations in stored order; function words have no forms. */
  public async findWordLexemesForToken(tokenId: string): Promise<WordLexeme[]> {
    const word = await this.findWordForToken(tokenId);
    if (!word) return [];

    return this.wordLexemeRepository.find({
      order: { id: "ASC", lexeme: { translations: { id: "ASC" } } },
      relations: { lexeme: { translations: true } },
      where: { word: { id: word.id } },
    });
  }

  /**
   * Maps the lexemes a word is a headword of to candidates described as its
   * headword, leaving out any lexeme the word's forms already name.
   */
  public toHeadwordCandidates(
    wordLexemes: readonly WordLexeme[],
    wordForms: readonly WordForm[],
  ): WordCandidateType[] {
    const named = new Set(wordForms.map(({ form }) => form.lexeme.id));
    return wordLexemes
      .filter(({ lexeme }) => !named.has(lexeme.id))
      .map(({ lexeme }) =>
        Object.assign(new WordCandidateType(), {
          definition: lexeme.translations?.[0]?.data ?? null,
          description: "headword",
          lemma: lexeme.lemma,
          lexemeId: lexeme.id,
          partOfSpeech: lexeme.partOfSpeech,
          translations: (lexeme.translations ?? []).map(({ data }) => data),
        }),
      );
  }

  /**
   * Maps the word-form links of one word to candidates, one per link, each with
   * its lexeme's headword, part of speech, and first translation.
   */
  public toWordCandidates(wordForms: readonly WordForm[]): WordCandidateType[] {
    return wordForms.map(({ form }) =>
      Object.assign(new WordCandidateType(), {
        definition: form.lexeme.translations?.[0]?.data ?? null,
        description: this.describeForm(form),
        lemma: form.lexeme.lemma,
        lexemeId: form.lexeme.id,
        partOfSpeech: form.lexeme.partOfSpeech,
        translations: (form.lexeme.translations ?? []).map(({ data }) => data),
      }),
    );
  }
}
