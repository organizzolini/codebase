import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";
import { remark } from "remark";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import { MoreThanOrEqual } from "typeorm";
import YAML from "yaml";

import { Author, Line, Text, Token, Word } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { LibraryTextsService } from "../../../library/modules/library-texts/library-texts.service";

import {
  authorIdToName,
  DEFAULT_LINE_CHUNK_SIZE,
  DEFAULT_TEXT_CHUNK_SIZE,
  DEFAULT_TOKEN_CHUNK_SIZE,
  TOKEN_SEGMENT_PATTERN,
  WORD_TOKEN_PATTERN,
} from "./literature.constants";
import { LiteratureAttributesService } from "./modules/literature-attributes/literature-attributes.service";
import { LiteratureLineParsingService } from "./modules/literature-line-parsing/literature-line-parsing.service";
import { LiteratureLibraryScanService } from "./modules/literature-text-ingestion/literature-library-scan.service";
import { LiteratureTextIngestionService } from "./modules/literature-text-ingestion/literature-text-ingestion.service";
import { LiteratureWordLinkingService } from "./modules/literature-word-linking/literature-word-linking.service";

import type { IngestTextArguments, LibraryEntry } from "./literature.types";
import type { Paragraph, Root } from "mdast";
import type { EntityManager, Repository } from "typeorm";
import type { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity.js";

/** Ingests stored library texts into normalized literature data. */
@Injectable()
export class LiteratureService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
    private readonly libraryTextsService: LibraryTextsService,
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    @InjectRepository(Word)
    private readonly wordRepository: Repository<Word>,
    private readonly lineParsingService: LiteratureLineParsingService,
    private readonly literatureLibraryScanService: LiteratureLibraryScanService,
    private readonly literatureTextIngestionService: LiteratureTextIngestionService,
    private readonly literatureWordLinkingService: LiteratureWordLinkingService,
    private readonly logger: LoggerService,
    @Inject(LiteratureAttributesService)
    private readonly attributes: LiteratureAttributesService,
  ) {
    this.logger.setContext(LiteratureService.name);
    const outputDirectory = path.join(process.cwd(), "output");
    if (!existsSync(outputDirectory)) {
      mkdirSync(outputDirectory, { recursive: true });
    }

    this.logFilePath = path.join(
      outputDirectory,
      `literature-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.log`,
    );
  }

  // 🔐 Private Fields

  private readonly logFilePath: string;

  private readonly memoizedWordCache = new Map<string, null | string>();
  private wordsCache: Map<string, string> | null = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Ensure parent texts for literature ingestion.
   */
  private async ensureParentTexts(
    authorEntity: Author,
    authorSlug: string,
    texts: LibraryEntry[],
  ): Promise<Map<string, Text>> {
    const parentTexts = new Map<string, Text>();
    for (const text of texts) {
      if (text.pathParts.length === 0) continue;
      let currentPath = authorSlug;
      for (const part of text.pathParts) {
        const parentSlug = currentPath;
        currentPath = `${currentPath}/${part}`;
        if (parentTexts.has(currentPath)) continue;
        const parentText = parentTexts.get(parentSlug);
        await this.textRepository.upsert(
          {
            author: { id: authorEntity.id },
            ...(parentText ? { parentText: { id: parentText.id } } : {}),
            slug: currentPath,
            title: _.startCase(part),
            type: "book",
          },
          { conflictPaths: ["slug"], skipUpdateIfNoValuesChanged: true },
        );
        const newParent = await this.textRepository.findOneOrFail({
          where: { slug: currentPath },
        });
        parentTexts.set(currentPath, newParent);
      }
    }
    return parentTexts;
  }
  /**
   * Extracts tokens from line from literature ingestion input.
   */
  private extractTokensFromLine(
    line: Line,
    text: Text,
    wordMap: Map<string, string>,
  ): QueryDeepPartialEntity<Token>[] {
    const tokenStrings = line.data.match(TOKEN_SEGMENT_PATTERN) || [];
    return tokenStrings.map((data, index) => {
      const isPunctuation = !WORD_TOKEN_PATTERN.test(data);
      let wordId: null | string = null;
      if (!isPunctuation) {
        wordId = this.memoizedWordCache.get(data) ?? null;
        if (!wordId) {
          wordId = this.literatureWordLinkingService.resolve(data, wordMap);
          this.memoizedWordCache.set(data, wordId);
        }
      }
      return {
        author: { id: text.author.id },
        data,
        index,
        isPunctuation,
        line: { id: line.id },
        text: { id: text.id },
        word: wordId ? { id: wordId } : null,
      };
    });
  }

  /**
   * Gets words cache used by literature ingestion.
   */
  private async getWordsCache(): Promise<Map<string, string>> {
    if (!this.wordsCache) {
      this.logger.info("📖 Caching dictionary words for token mapping");
      const words = await this.wordRepository.find({
        select: { data: true, id: true },
      });
      this.wordsCache = new Map(words.map((word) => [word.data, word.id]));
      this.logger.info("📖 Cached words", undefined, {
        count: this.wordsCache.size,
      });
    }
    return this.wordsCache;
  }
  /**
   * Ingests author group in the literature ingestion pipeline.
   */
  private async ingestAuthorGroup(
    authorSlug: string,
    texts: LibraryEntry[],
  ): Promise<void> {
    this.logger.info("👤 Starting author", undefined, { authorSlug });
    await this.authorRepository.upsert(
      {
        name: authorIdToName[authorSlug] || _.startCase(authorSlug),
        slug: authorSlug,
      },
      { conflictPaths: ["slug"], skipUpdateIfNoValuesChanged: true },
    );
    const authorEntity = await this.authorRepository.findOneOrFail({
      where: { slug: authorSlug },
    });
    await this.attributes.removeReplacedTexts(
      this.textRepository,
      authorEntity.id,
      texts,
    );
    const parentTexts = await this.ensureParentTexts(
      authorEntity,
      authorSlug,
      texts,
    );
    await this.ingestTextChunks({
      authorEntity,
      authorSlug,
      parentTexts,
      texts,
    });
  }
  /**
   * Ingests lines in the literature ingestion pipeline.
   */
  private async ingestLines(
    text: Text,
    ast: Root,
    manager: EntityManager,
  ): Promise<void> {
    this.logger.info("📜 Parsing lines for text", undefined, {
      title: text.title,
    });
    const wordMap = await this.getWordsCache();
    const tokenEntities: QueryDeepPartialEntity<Token>[] = [];
    const paragraphs = ast.children.filter(
      (child): child is Paragraph => child.type === "paragraph",
    );
    if (paragraphs.length === 0)
      this.logger.warn("📜 Missing lines in text", undefined, {
        slug: text.slug,
      });
    const lineEntities = paragraphs.map((paragraph, index) =>
      this.lineParsingService.buildLineEntityFromParagraph(
        paragraph,
        index,
        text,
      ),
    );
    const savedLines = await this.upsertAndFetchLines(
      lineEntities,
      text,
      manager,
    );
    this.logger.info("💾 Saved lines", undefined, {
      count: savedLines.length,
    });
    for (const line of savedLines) {
      const tokens = this.extractTokensFromLine(line, text, wordMap);
      tokenEntities.push(...tokens);
    }
    await this.upsertTokens(tokenEntities, text, manager);
    const counts = this.attributes.countTokens(
      tokenEntities,
      savedLines.length,
    );
    await manager.getRepository(Text).update({ id: text.id }, counts);
  }
  /**
   * Ingests text in the literature ingestion pipeline.
   */
  private async ingestText(args: IngestTextArguments): Promise<void> {
    const { author, key, parentText, textSlugName, title } = args;
    const textSlug = parentText
      ? `${parentText.slug}/${textSlugName}`
      : `${author.slug}/${textSlugName}`;
    const content = await this.libraryTextsService.readContent(key);
    const ast = remark().use(remarkFrontmatter).use(remarkGfm).parse(content);
    const frontmatterData = this.parseFrontmatter(ast);
    const authorMetadata = frontmatterData["author_metadata"];
    if (this.attributes.isRecord(authorMetadata)) {
      Object.assign(
        author,
        this.attributes.mergeAuthor(author, authorMetadata),
      );
      await this.authorRepository.save(author);
    }
    // One transaction, so a text is never left half written.
    await this.textRepository.manager.transaction(async (manager) => {
      const text = await this.saveTextToDatabase({
        author,
        frontmatterData,
        manager,
        parentText,
        textSlug,
        title,
      });
      await this.ingestLines(text, ast, manager);
    });
  }
  /**
   * Ingests text chunks in the literature ingestion pipeline.
   */
  private async ingestTextChunks(args: {
    authorEntity: Author;
    authorSlug: string;
    parentTexts: Map<string, Text>;
    texts: LibraryEntry[];
  }): Promise<void> {
    const { authorEntity, authorSlug, parentTexts, texts } = args;
    let currentText = 0;
    const totalTexts = texts.length;
    const textChunks = _.chunk(texts, DEFAULT_TEXT_CHUNK_SIZE);
    for (const chunk of textChunks) {
      for (const textEntry of chunk) {
        currentText++;
        await this.literatureTextIngestionService.ingestTextWithLogging(
          {
            ingestText: async (ingestArguments): Promise<void> =>
              this.ingestText(ingestArguments),
          },
          {
            authorEntity,
            authorSlug,
            currentText,
            logFilePath: this.logFilePath,
            parentTexts,
            textEntry,
            totalTexts,
          },
        );
      }
    }
  }
  /**
   * Parses frontmatter during literature ingestion.
   */
  private parseFrontmatter(ast: Root): Record<string, unknown> {
    const yamlNode = ast.children.find((node) => node.type === "yaml");
    if (!yamlNode?.value) return {};
    try {
      const parsed: unknown = YAML.parse(yamlNode.value);
      return this.attributes.isRecord(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  /**
   * Save text to database for literature ingestion.
   */
  private async saveTextToDatabase(args: {
    author: Author;
    frontmatterData: Record<string, unknown>;
    manager: EntityManager;
    parentText: Text | undefined;
    textSlug: string;
    title: string;
  }): Promise<Text> {
    const { author, frontmatterData, manager, parentText, textSlug, title } =
      args;
    const texts = manager.getRepository(Text);
    const textSaveObject: QueryDeepPartialEntity<Text> = {
      author: { id: author.id },
      slug: textSlug,
      title,
      type: "text",
    };
    if (parentText) {
      textSaveObject.parentText = { id: parentText.id };
    }
    const { attributes, invalidFields } =
      this.attributes.parseText(frontmatterData);
    if (invalidFields.length > 0) {
      this.logger.warn("🏷️ Ignoring invalid text fields", undefined, {
        invalidFields,
        slug: textSlug,
      });
    }
    Object.assign(textSaveObject, attributes);
    await texts.upsert(textSaveObject, {
      conflictPaths: ["slug"],
      skipUpdateIfNoValuesChanged: true,
    });
    const textEntity = await texts.findOneOrFail({
      relations: { author: true },
      where: { slug: textSlug },
    });

    if (this.attributes.isRecord(frontmatterData["text_metadata"])) {
      textEntity.metadata = frontmatterData["text_metadata"];
      await texts.save(textEntity);
    }

    return textEntity;
  }
  /**
   * Upsert and fetch lines for literature ingestion, deleting what is past a shrunk text or line.
   */
  private async upsertAndFetchLines(
    lineEntities: QueryDeepPartialEntity<Line>[],
    text: Text,
    manager: EntityManager,
  ): Promise<Line[]> {
    const lines = manager.getRepository(Line);
    // A shrunk text's old last lines go, with their tokens; never all of them.
    if (lineEntities.length > 0) {
      await lines.delete({
        index: MoreThanOrEqual(lineEntities.length),
        text: { id: text.id },
      });
    }
    // In turn: a transaction has one connection.
    for (const chunk of _.chunk(lineEntities, DEFAULT_LINE_CHUNK_SIZE)) {
      await lines.upsert(chunk, {
        conflictPaths: ["text", "index"],
        skipUpdateIfNoValuesChanged: true,
      });
    }
    const savedLines = await lines.find({
      loadEagerRelations: false,
      order: { index: "ASC" },
      select: { data: true, id: true, index: true },
      where: { text: { id: text.id } },
    });
    const pastEnds = savedLines.map((line) => ({
      index: MoreThanOrEqual(
        line.data.match(TOKEN_SEGMENT_PATTERN)?.length ?? 0,
      ),
      line: { id: line.id },
    }));
    for (const chunk of _.chunk(pastEnds, DEFAULT_LINE_CHUNK_SIZE)) {
      await manager.getRepository(Token).delete(chunk);
    }
    return savedLines;
  }
  /**
   * Upsert tokens for literature ingestion.
   */
  private async upsertTokens(
    tokenEntities: QueryDeepPartialEntity<Token>[],
    text: Text,
    manager: EntityManager,
  ): Promise<void> {
    this.logger.info("💾 Saving tokens for text", undefined, {
      count: tokenEntities.length,
      title: text.title,
    });
    const tokens = manager.getRepository(Token);
    for (const chunk of _.chunk(tokenEntities, DEFAULT_TOKEN_CHUNK_SIZE)) {
      await tokens.upsert(chunk, {
        conflictPaths: ["line", "index"],
        skipUpdateIfNoValuesChanged: true,
      });
    }
  }
  // 🌎 Public Methods

  /** Ingests all selected texts grouped by author. */
  public async ingestAllAuthors(textsToIngest: LibraryEntry[]): Promise<void> {
    // A Map keeps the authors in the order of their first text.
    const authors = new Map<string, LibraryEntry[]>();
    for (const entry of textsToIngest) {
      const texts = authors.get(entry.authorSlug);
      if (texts) texts.push(entry);
      else authors.set(entry.authorSlug, [entry]);
    }
    let currentAuthor = 0;
    const totalAuthors = authors.size;
    for (const [authorSlug, texts] of authors) {
      await this.ingestAuthorGroup(authorSlug, texts);
      currentAuthor++;
      this.logger.info("👤 Completed author", undefined, {
        authorSlug,
        current: currentAuthor,
        percent: Number(((currentAuthor / totalAuthors) * 100).toFixed(2)),
        total: totalAuthors,
      });
    }
  }

  /** Lists the stored library texts. */
  public async scanLibrary(): Promise<LibraryEntry[]> {
    return this.literatureLibraryScanService.scanLibrary();
  }
}
