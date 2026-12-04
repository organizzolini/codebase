import { Inject, Injectable } from "@nestjs/common";

import {
  mapNullableRelation,
  mapRelation,
  toDeletableFields,
} from "@codebase/interface";

import { WordsService } from "../../../words/words.service";
import { AuthorType } from "../authors/author.entities";
import { LineType } from "../lines/line.entities";
import { TextType } from "../texts/text.entities";
import { TokenType } from "../tokens/token.entities";

import type {
  LineRelationField,
  TextRelationField,
  TokenRelationField,
} from "../../literature.types";
import type { MappedFields } from "@codebase/interface";
import type { Author, Line, Text, Token } from "@codebase/lexico-db";

/**
 * Maps the author, text, line and token entities to their GraphQL types.
 */
@Injectable()
export class LiteratureMappingService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(WordsService) private readonly wordsService: WordsService,
  ) {}

  // 🌎 Public Methods

  /** Maps an author to its GraphQL type. */
  public toAuthorType(author: Author): AuthorType {
    return Object.assign(new AuthorType(), {
      ...toDeletableFields(author),
      endYear: author.endYear,
      era: author.era,
      fullName: author.fullName,
      name: author.name,
      slug: author.slug,
      startYear: author.startYear,
    } satisfies MappedFields<AuthorType>);
  }

  /** Maps a line, and each relation it loaded, to its GraphQL type. */
  public toLineType(line: Line): LineType {
    return Object.assign(new LineType(), {
      ...toDeletableFields(line),
      author: mapRelation(line.author, (value) => this.toAuthorType(value)),
      data: line.data,
      index: line.index,
      label: line.label,
      text: mapRelation(line.text, (value) => this.toTextType(value)),
    } satisfies MappedFields<LineType, LineRelationField>);
  }

  /** Maps a text, and each relation it loaded, to its GraphQL type. */
  public toTextType(text: Text): TextType {
    return Object.assign(new TextType(), {
      ...toDeletableFields(text),
      author: mapRelation(text.author, (value) => this.toAuthorType(value)),
      collection: text.collection,
      edition: text.edition,
      editors: text.editors,
      endYear: text.endYear,
      findSpot: text.findSpot,
      inscriptionType: text.inscriptionType,
      lineCount: text.lineCount,
      material: text.material,
      parentText: mapNullableRelation(text.parentText, (value) =>
        this.toTextType(value),
      ),
      printYear: text.printYear,
      province: text.province,
      publisher: text.publisher,
      recognisedWordCount: text.recognisedWordCount,
      slug: text.slug,
      startYear: text.startYear,
      title: text.title,
      type: text.type,
      wordCount: text.wordCount,
      workIdentifier: text.workIdentifier,
    } satisfies MappedFields<TextType, TextRelationField>);
  }

  /** Maps a token, and each relation it loaded, to its GraphQL type. */
  public toTokenType(token: Token): TokenType {
    return Object.assign(new TokenType(), {
      ...toDeletableFields(token),
      author: mapRelation(token.author, (value) => this.toAuthorType(value)),
      data: token.data,
      index: token.index,
      isPunctuation: token.isPunctuation,
      line: mapRelation(token.line, (value) => this.toLineType(value)),
      text: mapRelation(token.text, (value) => this.toTextType(value)),
      word: mapNullableRelation(token.word, (value) =>
        this.wordsService.toWordType(value),
      ),
    } satisfies MappedFields<TokenType, TokenRelationField>);
  }
}
