import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";
import { In, Repository } from "typeorm";

import { LibraryText } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { LEXICO_INGESTION_BY_ID } from "../../../lexico-ingestion/lexico-ingestion.constants";
import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LIBRARY_TEXTS_BATCH_SIZE } from "./library-texts.constants";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";
import type {
  LibraryTextKey,
  LibraryTextsReplacement,
} from "./library-texts.types";

/**
 * Lists, reads and replaces `library_texts`, ordering positions by their bytes.
 */
@Injectable()
export class LibraryTextsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(LibraryText)
    private readonly textRepository: Repository<LibraryText>,
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly storedTextService: StoredTextService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LibraryTextsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The stored `<author>/<path>`s a source no longer produces. None unless it
   * loaded whole and gave something, and none under `--text`.
   */
  private async findStaleTexts(
    { isWhole, options, source }: LibraryTextsReplacement,
    produced: ReadonlyMap<string, string>,
  ): Promise<string[]> {
    if (!isWhole || produced.size === 0) {
      this.logger.warn(
        "📚 Removing no stored text, as the source gave none or did not load whole",
        undefined,
        { source },
      );
      return [];
    }
    if (options.text) return [];
    const stored = await this.listKeys(source);
    return stored
      .filter(({ author }) => !options.author || author === options.author)
      .map(({ author, path }) => `${author}/${path}`)
      .filter((text) => !produced.has(text));
  }

  /** Deletes one batch of `<author>/<path>`s of a source. */
  private async remove(source: string, texts: string[]): Promise<void> {
    const byAuthor = _.groupBy(texts, (text) => this.splitText(text).author);
    for (const [author, ofAuthor] of Object.entries(byAuthor)) {
      await this.textRepository.delete({
        author,
        path: In(ofAuthor.map((text) => this.splitText(text).path)),
        source,
      });
    }
    if (texts.length > 0) {
      this.logger.info("🧹 Removed texts no longer produced", undefined, {
        count: texts.length,
        source,
      });
    }
  }

  /** Adds or replaces one batch of texts, leaving unchanged rows alone. */
  private async save(
    source: string,
    texts: [text: string, content: string][],
  ): Promise<void> {
    if (texts.length === 0) return;
    await this.textRepository.upsert(
      texts.map(([text, content]) => ({
        ...this.splitText(text),
        content: this.storedTextService.stripNulCharacters(content),
        createdBy: LEXICO_INGESTION_BY_ID,
        source,
        updatedBy: LEXICO_INGESTION_BY_ID,
      })),
      {
        conflictPaths: ["source", "author", "path"],
        skipUpdateIfNoValuesChanged: true,
      },
    );
  }

  /** The author and path of an `<author>/<path>`; an author holds no slash. */
  private splitText(text: string): { author: string; path: string } {
    const slash = text.indexOf("/");
    return { author: text.slice(0, slash), path: text.slice(slash + 1) };
  }

  // 🌎 Public Methods

  /** Whether any position of a source can fall in the range. */
  public coversSource(
    source: string,
    { end, start }: LibrarySourceRange,
  ): boolean {
    // "0" follows "/", so `<source>0` is past every position of the source.
    return (
      (end === undefined || `${source}/` <= end) &&
      (start === undefined || `${source}0` > start)
    );
  }

  /** The keys of every stored text, or of one source's. */
  public async listKeys(source?: string): Promise<LibraryTextKey[]> {
    return await this.textRepository.find({
      select: { author: true, path: true, source: true },
      ...(source ? { where: { source } } : {}),
    });
  }

  /**
   * A text `listKeys` named.
   *
   * @throws When it is no longer stored.
   */
  public async readContent(key: LibraryTextKey): Promise<string> {
    const row = await this.textRepository.findOneBy({ ...key });
    if (!row) {
      throw new Error(`No stored text ${key.source}/${key.author}/${key.path}`);
    }
    return row.content;
  }

  /**
   * Stores a source's texts in the range and removes its stale ones, in
   * position order, so a stopped run resumes.
   */
  public async replace(replacement: LibraryTextsReplacement): Promise<void> {
    const { range, source, texts } = replacement;
    const produced = new Map(
      [...texts].map(([text, content]) => [
        this.storedTextService.stripNulCharacters(text),
        content,
      ]),
    );
    const stale = await this.findStaleTexts(replacement, produced);
    const positions = this.selectRange(
      [...produced.keys(), ...stale],
      (text) => `${source}/${text}`,
      range,
    );
    for (const batch of _.chunk(positions, LIBRARY_TEXTS_BATCH_SIZE)) {
      this.logger.info("📍 Reached position", undefined, {
        position: `${source}/${batch[0] ?? ""}`,
      });
      await this.save(
        source,
        batch.flatMap((text) => {
          const content = produced.get(text);
          return content === undefined ? [] : [[text, content]];
        }),
      );
      await this.remove(
        source,
        batch.filter((text) => !produced.has(text)),
      );
    }
  }

  /** The items whose position is in the range, in byte order of position. */
  public selectRange<T>(
    items: T[],
    toPosition: (item: T) => string,
    range: LibrarySourceRange,
  ): T[] {
    const byPosition = new Map<string, T[]>();
    for (const item of items) {
      const position = toPosition(item);
      const same = byPosition.get(position);
      if (same) same.push(item);
      else byPosition.set(position, [item]);
    }
    return this.librarySourcesService
      .selectRange([...byPosition.keys()], range)
      .flatMap((position) => byPosition.get(position) ?? []);
  }
}
