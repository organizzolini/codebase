import { Inject, Injectable } from "@nestjs/common";
import { z } from "zod";

import {
  ADJECTIVAL_LAYOUT,
  adjectivalPartOfSpeechSet,
  ADVERB_LAYOUT,
  NOMINAL_LAYOUT,
  nominalPartOfSpeechSet,
  VERB_LAYOUTS,
} from "../../forms.constants";
import { FormsTransientWordsService } from "../forms-transient-words/forms-transient-words.service";

import type { FormLayout, FormStep, PlacedWords } from "../../forms.types";
import type { Form, Lexeme, PartOfSpeech } from "@codebase/lexico-db";

/** Turns a parsed inflection table into Form entities, one per cell. */
@Injectable()
export class FormsBuilderService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(FormsTransientWordsService)
    private readonly transientWordsService: FormsTransientWordsService,
  ) {}

  // 🔐 Private Fields

  private readonly tableSchema = z.record(z.string(), z.unknown());

  private readonly wordsSchema = z.array(z.string()).nonempty();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the form of each cell a layout finds in a table. */
  private buildForms(
    layout: FormLayout,
    rawForms: unknown,
    lexeme: Lexeme,
  ): Form[] {
    return this.readPlacedWords(rawForms, layout.path).map(
      ({ attributes, words }) => {
        const form = Object.assign(layout.createForm(), attributes, { lexeme });
        this.transientWordsService.setTransientWords(form, words);
        return form;
      },
    );
  }

  /** Lists the words at the end of a path, skipping keys and cells it does not expect. */
  private readPlacedWords(
    data: unknown,
    [step, ...path]: readonly FormStep[],
  ): PlacedWords[] {
    if (step === undefined) {
      const words = this.wordsSchema.safeParse(data);
      return words.success ? [{ attributes: {}, words: words.data }] : [];
    }

    const table = this.tableSchema.safeParse(data);
    if (!table.success) return [];
    if (typeof step === "string") {
      return this.readPlacedWords(table.data[step], path);
    }

    return Object.entries(table.data)
      .filter(([key]) => step.values.includes(key))
      .flatMap(([key, value]) =>
        this.readPlacedWords(value, path).map(({ attributes, words }) => ({
          attributes: { ...attributes, [step.attribute]: key },
          words,
        })),
      );
  }

  // 🌎 Public Methods

  /**
   * Builds Form entities for a part of speech, routing by morphological type. Returns an empty array when unsupported.
   */
  buildFormsForPartOfSpeech(
    pos: PartOfSpeech,
    rawForms: unknown,
    lexeme: Lexeme,
  ): Form[] {
    if (adjectivalPartOfSpeechSet.has(pos)) {
      return this.buildForms(ADJECTIVAL_LAYOUT, rawForms, lexeme);
    }

    if (pos === "adverb") {
      return this.buildForms(ADVERB_LAYOUT, rawForms, lexeme);
    }

    if (nominalPartOfSpeechSet.has(pos)) {
      // A pronoun or determiner declined by gender, such as hic, reads as an adjective does.
      const genderedForms = this.buildForms(
        ADJECTIVAL_LAYOUT,
        rawForms,
        lexeme,
      );
      return genderedForms.length > 0
        ? genderedForms
        : this.buildForms(NOMINAL_LAYOUT, rawForms, lexeme);
    }

    if (pos === "verb") {
      return VERB_LAYOUTS.flatMap((layout) =>
        this.buildForms(layout, rawForms, lexeme),
      );
    }

    return [];
  }
}
