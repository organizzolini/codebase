import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  Lexeme,
  type Repository,
} from "@codebase/lexico-db";

import { LexemesService } from "../../../../../lexemes/lexemes.service";
import { AttributesService } from "../../../attributes/attributes.service";
import { DictionaryErrorsService } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";

import { SELECTED_RELATIONS } from "./dictionary-selection.constants";

import type { DictionaryLemmaEntity } from "../../dictionary-lemmas.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Reads the parts a query selects of the lemmas on a page.
 */
@Injectable()
export class DictionarySelectionService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DictionaryErrorsService)
    private readonly dictionaryErrorsService: DictionaryErrorsService,
    @Inject(LexemesService) private readonly lexemesService: LexemesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A loaded lexeme as a row, its unselected parts null. */
  private toLemma(
    lexeme: Lexeme,
    selection: ReadonlySet<string>,
  ): Omit<GraphQLData<DictionaryLemmaEntity>, "match"> {
    const type = this.lexemesService.toLexemeType(lexeme);

    return {
      etymology: selection.has("etymology") ? (type.etymology ?? null) : null,
      forms: selection.has("inflected-forms") ? type.forms : null,
      frequency: selection.has("frequency") ? lexeme.frequency : null,
      id: type.id,
      inflection: type.inflection ?? null,
      lemma: type.lemma,
      partOfSpeech: type.partOfSpeech,
      principalParts: selection.has("principal-parts")
        ? type.principalParts
        : null,
      pronunciation: type.pronunciations ?? null,
      translations: type.translations ?? null,
    };
  }

  // 🌎 Public Methods

  /** The lemmas of the ids still there, their selected parts read in a fixed number of statements. */
  public async lemmasOf(
    ids: string[],
    selection: ReadonlySet<string>,
  ): Promise<Map<string, Omit<GraphQLData<DictionaryLemmaEntity>, "match">>> {
    if (ids.length === 0) return new Map();

    const relations = Object.entries(SELECTED_RELATIONS).flatMap(
      ([attribute, relation]) =>
        selection.has(attribute) ? [[relation, true] as const] : [],
    );
    const lexemes = await this.lexemeRepository.find({
      relationLoadStrategy: "query",
      relations: Object.fromEntries(relations),
      where: { id: In(ids) },
    });

    return new Map(
      lexemes.map((lexeme) => [lexeme.id, this.toLemma(lexeme, selection)]),
    );
  }

  /** The attributes to read: all the selectable ones when none are named. */
  public selectionOf(input: GraphQLData<QueryInput>): ReadonlySet<string> {
    const selectable = this.attributesService
      .findAll()
      .attributes.filter(({ isSelectable }) => isSelectable)
      .map(({ slug }) => slug);

    if (!input.selecting) return new Set(selectable);

    for (const attribute of input.selecting.attributes) {
      if (!selectable.includes(attribute)) {
        throw this.attributesService.refusalOf(
          attribute,
          `${attribute} cannot be selected.`,
          this.dictionaryErrorsService.notFound(
            "selectable attribute",
            attribute,
          ),
        );
      }
    }

    return new Set(input.selecting.attributes);
  }
}
