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
  LibraryTextPath,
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
   * The stored `<author>/<path>`s a source no longer produces. None while an
   * input is unreadable or it gave nothing, and none under `--text`.
   */
  private async findStaleTexts(
    { kept, options, source, unreadable }: LibraryTextsReplacement,
    produced: ReadonlyMap<string, string>,
  ): Promise<string[]> {
    if (unreadable.size > 0 || produced.size === 0) {
      this.logger.warn(
        "📚 Removing no stored text of the source until its inputs are fixed",
        undefined,
        {
          inputs:
            unreadable.size > 0 ? [...unreadable] : ["no input gave a text"],
          source,
        },
      );
      return [];
    }
    if (options.text) return [];
    const stored = await this.listPaths(source);
    const protectedKeys = new Set(
      [...kept].map((key) => this.storedTextService.stripNulCharacters(key)),
    );
    return stored
      .filter(({ author }) => !options.author || author === options.author)
      .map(({ author, path }) => `${author}/${path}`)
      .filter(
        (text) => !produced.has(text) && !this.isKept(text, protectedKeys),
      );
  }

  /** Whether the text, or a key it nests in, is one of `keys`. */
  private isKept(text: string, keys: ReadonlySet<string>): boolean {
    const parts = text.split("/");
    return parts.some((_part, index) =>
      keys.has(parts.slice(0, index + 1).join("/")),
    );
  }

  /** A source's `<author>/<path>`s in the range, in byte order. */
  private orderTexts(
    source: string,
    texts: string[],
    range: LibrarySourceRange,
  ): string[] {
    return this.librarySourcesService
      .selectRange(
        texts.map((text) => `${source}/${text}`),
        range,
      )
      .map((position) => position.slice(source.length + 1));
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

  /** The texts by the key stored: the same map unless a key holds a NUL. */
  private toStoredKeys(
    texts: ReadonlyMap<string, string>,
  ): ReadonlyMap<string, string> {
    for (const text of texts.keys()) {
      if (text.includes("\0")) {
        return new Map(
          [...texts].map(([key, content]) => [
            this.storedTextService.stripNulCharacters(key),
            content,
          ]),
        );
      }
    }
    return texts;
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

  /** The key of every stored text. */
  public async listKeys(): Promise<LibraryTextKey[]> {
    return await this.textRepository
      .createQueryBuilder("text")
      .select("text.author", "author")
      .addSelect("text.path", "path")
      .addSelect("text.source", "source")
      .getRawMany<LibraryTextKey>();
  }

  /** The author and path of every stored text, or of one source's. */
  public async listPaths(source?: string): Promise<LibraryTextPath[]> {
    const query = this.textRepository
      .createQueryBuilder("text")
      .select("text.author", "author")
      .addSelect("text.path", "path");
    if (source) query.where("text.source = :source", { source });
    return await query.getRawMany<LibraryTextPath>();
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
    const { range, source } = replacement;
    const produced = this.toStoredKeys(replacement.texts);
    const stale = await this.findStaleTexts(replacement, produced);
    const positions = this.orderTexts(
      source,
      [...produced.keys(), ...stale],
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
