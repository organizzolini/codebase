import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import { WordsService } from "../../../words/words.service";
import { AuthorType } from "../authors/modules/author-queries/author-queries.entities";
import { LineType } from "../lines/modules/line-queries/line-queries.entities";
import { TextType } from "../texts/modules/text-queries/text-queries.entities";
import { TokenType } from "../tokens/modules/token-queries/token-queries.entities";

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
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Maps an author to its GraphQL type. */
  public toAuthorType(author: Author): AuthorType {
    return Object.assign(new AuthorType(), {
      ...this.graphqlServerService.toDeletableFields(author),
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
      ...this.graphqlServerService.toDeletableFields(line),
      author: this.graphqlServerService.mapRelation(line.author, (value) =>
        this.toAuthorType(value),
      ),
      data: line.data,
      index: line.index,
      label: line.label,
      text: this.graphqlServerService.mapRelation(line.text, (value) =>
        this.toTextType(value),
      ),
    } satisfies MappedFields<LineType, LineRelationField>);
  }

  /** Maps a text, and each relation it loaded, to its GraphQL type. */
  public toTextType(text: Text): TextType {
    return Object.assign(new TextType(), {
      ...this.graphqlServerService.toDeletableFields(text),
      author: this.graphqlServerService.mapRelation(text.author, (value) =>
        this.toAuthorType(value),
      ),
      collection: text.collection,
      edition: text.edition,
      editors: text.editors,
      endYear: text.endYear,
      findSpot: text.findSpot,
      inscriptionType: text.inscriptionType,
      lineCount: text.lineCount,
      material: text.material,
      parentText: this.graphqlServerService.mapNullableRelation(
        text.parentText,
        (value) => this.toTextType(value),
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
      ...this.graphqlServerService.toDeletableFields(token),
      author: this.graphqlServerService.mapRelation(token.author, (value) =>
        this.toAuthorType(value),
      ),
      data: token.data,
      index: token.index,
      isPunctuation: token.isPunctuation,
      line: this.graphqlServerService.mapRelation(token.line, (value) =>
        this.toLineType(value),
      ),
      text: this.graphqlServerService.mapRelation(token.text, (value) =>
        this.toTextType(value),
      ),
      word: this.graphqlServerService.mapNullableRelation(token.word, (value) =>
        this.wordsService.toWordType(value),
      ),
    } satisfies MappedFields<TokenType, TokenRelationField>);
  }
}
