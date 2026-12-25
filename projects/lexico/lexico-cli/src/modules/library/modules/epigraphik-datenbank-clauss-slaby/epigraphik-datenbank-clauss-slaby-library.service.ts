// `obj` is the field name the EDCS API returns, not an abbreviation this code chose.
// cspell:ignore obj fundort inschrifttyp datierung

import path from "node:path";

import { Injectable } from "@nestjs/common";
import _ from "lodash";
import YAML from "yaml";

import { Author, Text, textCollection } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import {
  epigraphikDatenbankRecordSchema,
  MINIMUM_RECORDS_FOR_WARNING,
  MISSING_SHARE_WARNING,
} from "./epigraphik-datenbank-clauss-slaby.constants";

import type { LoadedLibrary } from "../../library.types";
import type {
  EdcsRun,
  EpigraphikDatenbankRecord,
} from "./epigraphik-datenbank-clauss-slaby.types";

/**
 * Service for ingesting Epigraphik-Datenbank Clauss-Slaby inscriptions.
 */
@Injectable()
export class EpigraphikDatenbankClaussSlabyLibraryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly storedTextService: StoredTextService,
    private readonly logger: LoggerService,
    private readonly ingestionRunService: IngestionRunService,
  ) {
    this.logger.setContext(EpigraphikDatenbankClaussSlabyLibraryService.name);
  }

  readonly name = "epigraphik-datenbank-clauss-slaby";

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Registers the province book on the author the first time a province appears.
   */
  private addBookText(run: EdcsRun, province: string, bookSlug: string): void {
    const bookText = new Text();
    bookText.type = "book";
    bookText.title = province;
    bookText.slug = bookSlug;
    bookText.childTexts = [];
    run.booksMap.set(province, bookText);
    run.author.texts.push(bookText);
  }

  /** Adds one inscription's markdown under its province book; a second record on the same slug is logged and left out. */
  private addEdcsInscription(args: {
    attributes: Record<string, number | string | undefined>;
    id: string;
    province: string;
    run: EdcsRun;
    text: string;
  }): void {
    const { attributes, id, province, run, text } = args;
    const { authorSlug, library, options } = run;
    const bookSlug = _.kebabCase(province);
    const titleSlug = _.kebabCase(id);
    const textSlug = `${authorSlug}/${bookSlug}/${titleSlug}`;
    if (options?.text && textSlug !== options.text) return;
    if (!run.booksMap.has(province)) {
      this.addBookText(run, province, bookSlug);
    }
    const key = this.toKey(authorSlug, province, id);
    // Under `--text` the last record wins, as it did.
    if (!options?.text && library.texts.has(key)) {
      this.logger.warn("📄 Skipped duplicate EDCS id", undefined, {
        id,
        slug: textSlug,
      });
      return;
    }
    const frontmatterObject = {
      author: authorSlug,
      collection: textCollection.edcs,
      ..._.omitBy(attributes, (value) => value === undefined),
      text_metadata: { source_url: "https://db.edcs.eu" },
      title: id,
      type: "text",
    };
    library.texts.set(
      key,
      `---\n${YAML.stringify(frontmatterObject)}---\n\n# ${id}\n\n**${id}** ${text}\n`,
    );
  }

  /** Frontmatter keys for the province and each attribute; a missing one is undefined. */
  private buildEdcsAttributes(
    object: EpigraphikDatenbankRecord["obj"],
    province: string,
  ): Record<string, number | string | undefined> {
    return {
      end_year: object.datierung_bis ?? undefined,
      find_spot: object.fundort ?? undefined,
      inscription_type: object.inschrifttyp ?? undefined,
      material: object.material ?? undefined,
      province,
      start_year: object.datierung_von ?? undefined,
    };
  }

  /**
   * Builds structured data used during EDCS library ingestion.
   */
  private createSourceAuthor(authorSlug: string, host: string): Author {
    const author = new Author();
    author.name = "Epigraphik-Datenbank Clauss-Slaby";
    author.slug = authorSlug;
    author.metadata = { sourceUrl: host };
    author.texts = [];
    return author;
  }

  /**
   * Reads one validated EDCS record into its text.
   */
  private processEdcsRecord(
    record: EpigraphikDatenbankRecord,
    run: EdcsRun,
  ): void {
    const object = record.obj;
    const id = object["edcs-id"] || object.edcsId || "";
    const province = object.provinz || "Unknown Province";
    let cleanedText = object.inschriften[0]?.[0] ?? "";
    let previousText: string;
    do {
      previousText = cleanedText;
      cleanedText = cleanedText.replaceAll(/<[^>]*>?/gm, "");
    } while (cleanedText !== previousText);
    if (!cleanedText.trim()) {
      run.library.kept.add(this.toKey(run.authorSlug, province, id));
      return;
    }
    run.records++;
    const attributes = this.buildEdcsAttributes(object, province);
    for (const [key, value] of Object.entries(attributes)) {
      if (value === undefined) run.missing[key] = (run.missing[key] ?? 0) + 1;
    }
    this.addEdcsInscription({
      attributes,
      id,
      province,
      run,
      text: cleanedText,
    });
  }

  /**
   * Parses one chunk file, skipping invalid records so one bad record never stops the run.
   */
  private async processSourceChunkFile(args: {
    file: string;
    index: number;
    run: EdcsRun;
    total: number;
  }): Promise<void> {
    const { file, index, run, total } = args;
    this.logger.info("📜 Starting processing chunk", undefined, { file });
    try {
      const fileContent = await this.librarySourcesService.readContent(
        LIBRARY_SOURCES.edcs,
        file,
      );
      // Escaped NULs parse into real ones, which Postgres cannot store.
      const data = JSON.parse(fileContent, (_key, value: unknown) =>
        typeof value === "string"
          ? this.storedTextService.stripNulCharacters(value)
          : value,
      ) as { data: unknown[] };
      for (const [recordIndex, item] of data.data.entries()) {
        const parsed = epigraphikDatenbankRecordSchema.safeParse(item);
        if (parsed.success) {
          this.processEdcsRecord(parsed.data, run);
          continue;
        }
        run.library.unreadable.add(`${file} record ${recordIndex}`);
        this.logger.warn("📄 Skipped invalid EDCS record", undefined, {
          file,
          index: recordIndex,
          reason: parsed.error.issues.map((issue) => issue.message).join("; "),
        });
      }
      this.logger.info("📜 Completed processing chunk", undefined, {
        current: index + 1,
        file,
        percent: Number((((index + 1) / total) * 100).toFixed(2)),
        total,
      });
    } catch (error) {
      if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
      run.library.unreadable.add(file);
      this.logger.warn("📄 Failed reading chunk file", undefined, {
        file,
        reason: String(error),
      });
    }
  }

  /**
   * Processes the chunk files one at a time.
   */
  private async processSourceChunkStage(
    chunkFiles: string[],
    run: EdcsRun,
  ): Promise<void> {
    for (const [index, file] of chunkFiles.entries()) {
      await this.processSourceChunkFile({
        file,
        index,
        run,
        total: chunkFiles.length,
      });
    }
  }

  /**
   * The stored chunks, in path order.
   */
  private async readSourceChunkFiles(): Promise<string[]> {
    const paths = await this.librarySourcesService.listPaths(
      LIBRARY_SOURCES.edcs,
    );
    const chunkFiles = paths.filter((file) => file.endsWith(".json"));
    if (chunkFiles.length === 0) {
      this.logger.error(
        "📁 Found no stored chunks. Did you run the epigraphik-datenbank-clauss-slaby command first?",
      );
    }
    return chunkFiles;
  }

  /**
   * Logs how many records lacked each attribute, and warns when one is missing almost everywhere.
   */
  private reportAttributeCoverage(run: EdcsRun): void {
    this.logger.info("📊 Measured EDCS attribute coverage", undefined, {
      missing: run.missing,
      records: run.records,
    });
    if (run.records < MINIMUM_RECORDS_FOR_WARNING) return;
    const affected = Object.entries(run.missing)
      .filter(([, count]) => count / run.records >= MISSING_SHARE_WARNING)
      .map(([key]) => key);
    if (affected.length === 0) return;
    this.logger.warn(
      "⚠️ Found EDCS attributes missing on nearly every record; the API field names may be wrong",
      undefined,
      { affected, records: run.records },
    );
  }

  /** An inscription's `<author>/<province>/<id>`. */
  private toKey(authorSlug: string, province: string, id: string): string {
    return path.posix
      .join(authorSlug, _.kebabCase(province), `${_.kebabCase(id)}.md`)
      .slice(0, -".md".length);
  }

  // 🌎 Public Methods

  /**
   * Parse inscriptions from the stored Epigraphik-Datenbank Clauss-Slaby chunks and group them by province.
   */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<Author[]> {
    this.logger.info(
      "🗂️ Ingesting Epigraphik-Datenbank Clauss-Slaby from the stored chunks",
    );
    const authorSlug = "epigraphik-datenbank-clauss-slaby";
    if (options?.author && authorSlug !== options.author) return [];
    const chunkFiles = await this.readSourceChunkFiles();
    if (chunkFiles.length === 0) {
      library.unreadable.add("no stored chunk");
      return [];
    }
    const author = this.createSourceAuthor(
      authorSlug,
      "https://edcs.hist.uzh.ch/api/query",
    );
    const run: EdcsRun = {
      author,
      authorSlug,
      booksMap: new Map(),
      library,
      missing: {},
      options,
      records: 0,
    };
    await this.processSourceChunkStage(chunkFiles, run);
    this.reportAttributeCoverage(run);
    return [author];
  }
}
