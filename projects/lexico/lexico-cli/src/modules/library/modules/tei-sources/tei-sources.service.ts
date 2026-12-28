import { Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";
import _ from "lodash";
import YAML from "yaml";

import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { repositoryTreeSchema } from "./tei-sources.constants";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";
import type { TeiCorpus, TeiFile, TeiLoad } from "./tei-sources.types";

/**
 * Downloads a corpus of TEI files from GitHub into `library_sources`, and loads
 * the stored files as Markdown texts.
 */
@Injectable()
export class TeiSourcesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly ingestionRunService: IngestionRunService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(TeiSourcesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The file's address in its repository, which its texts cite. */
  private buildFileUrl(corpus: TeiCorpus, path: string): string {
    return `https://raw.githubusercontent.com/${corpus.repository}/master/${path}`;
  }

  /**
   * Fetches one file and stores it. A failed fetch keeps the stored row.
   *
   * @returns Whether it was stored.
   */
  private async downloadFile(
    corpus: TeiCorpus,
    xmlPath: string,
  ): Promise<boolean> {
    this.logger.info("📥 Downloading", undefined, { xmlPath });
    const content = await this.fetchFile(corpus, xmlPath);
    if (content === null) return false;
    // Outside the fetch's catch: a database that cannot save stops the run.
    await this.librarySourcesService.save(corpus.source, xmlPath, content);
    // A polite delay between requests.
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    return true;
  }

  /** The file's XML, or `null` when it cannot be fetched. */
  private async fetchFile(
    corpus: TeiCorpus,
    xmlPath: string,
  ): Promise<null | string> {
    const fileUrl = this.buildFileUrl(corpus, xmlPath);
    try {
      const response = await fetch(fileUrl);
      if (response.ok) return await response.text();
      this.logger.warn("📥 Failed fetching", undefined, {
        fileUrl,
        status: response.status,
      });
    } catch (error: unknown) {
      this.logger.error(
        "📥 Failed downloading",
        this.ingestionRunService.describeError(error),
        {
          xmlPath,
        },
      );
    }
    return null;
  }

  /**
   * The paths of the corpus's texts in its repository.
   *
   * @throws When the tree cannot be listed.
   */
  private async fetchTextPaths({
    isText,
    repository,
  }: TeiCorpus): Promise<string[]> {
    const treeUrl = `https://api.github.com/repos/${repository}/git/trees/master?recursive=1`;
    this.logger.info("🌳 Fetching tree", undefined, { treeUrl });
    const response = await fetch(treeUrl);
    if (!response.ok) {
      throw new Error(
        `Failed fetching the tree of ${repository}: HTTP ${response.status}`,
      );
    }
    const parsed = repositoryTreeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new Error(`Failed parsing the tree of ${repository}`);
    }
    return parsed.data.tree
      .filter(({ path, type }) => type === "blob" && isText(path))
      .map(({ path }) => path);
  }

  /** Whether `--author` and `--text` choose the file. */
  private isChosen(
    { authorSlug, titleSlug }: TeiFile,
    options: TeiLoad["options"],
  ): boolean {
    if (options?.author && authorSlug !== options.author) return false;
    return !options?.text || `${authorSlug}/${titleSlug}` === options.text;
  }

  /** Loads the texts of one stored file, when it is chosen. */
  private async loadFile(load: TeiLoad, xmlPath: string): Promise<void> {
    const { library, options, readTexts } = load;
    const file = await this.readFile(load, xmlPath);
    if (!file || !this.isChosen(file, options)) return;
    const texts = readTexts(file);
    if (texts.length === 0) {
      // No usable text: whatever it gave before stays.
      const text = `${file.authorSlug}/${file.titleSlug}`;
      library.kept.add(text);
      this.logger.warn("📜 Skipping empty or invalid text", undefined, {
        text,
        xmlPath,
      });
      return;
    }
    const frontmatter = this.readFrontmatter(load, file);
    for (const { content, path, title } of texts) {
      library.texts.set(
        `${file.authorSlug}/${path}`,
        `---\n${YAML.stringify({ ...frontmatter, title })}---\n\n# ${title}\n\n${content}\n`,
      );
    }
  }

  /**
   * Parses a stored file, or `null` when its author or title is unknown. One
   * whose names cannot be trusted is marked unreadable.
   */
  private async readFile(
    { corpus, library }: TeiLoad,
    xmlPath: string,
  ): Promise<null | TeiFile> {
    const xml = await this.librarySourcesService.readContent(
      corpus.source,
      xmlPath,
    );
    const $ = cheerio.load(xml, { xml: true });
    const names = $("titleStmt");
    const author =
      names.find("author").first().text().trim() || corpus.defaultNames?.author;
    const title =
      names.find("title").first().text().trim() || corpus.defaultNames?.title;
    // A download cut off lacks its closing root tag.
    const isTruncated = !/<\/TEI(?:\.2)?\s*>/.test(xml);
    // Truncated before its names end, a name may be half read.
    const isHalfNamed = isTruncated && !xml.includes("</titleStmt>");
    if (names.length === 0) library.unreadable.add(xmlPath);
    if (!author || !title || isHalfNamed) {
      library.unreadable.add(xmlPath);
      this.logger.warn("🏷️ Missing metadata in file", undefined, { xmlPath });
      return null;
    }
    // A truncated body is not text to store.
    if (isTruncated) $("body").remove();
    return {
      $,
      authorSlug: _.kebabCase(author),
      path: xmlPath,
      title,
      titleSlug: _.kebabCase(title),
    };
  }

  /** The frontmatter every text of a file shares. */
  private readFrontmatter(
    { corpus, readAttributes }: TeiLoad,
    file: TeiFile,
  ): Record<string, unknown> {
    const { $, authorSlug, path } = file;
    const readFirst = (name: string): string | undefined =>
      $(`sourceDesc biblStruct ${name}`).first().text().trim() ||
      $(`sourceDesc ${name}`).first().text().trim() ||
      undefined;
    const editors = $("titleStmt editor")
      .map((_index, element) => $(element).text().trim())
      .get();
    const printYear = /\d{4}/.exec(readFirst("date") ?? "")?.[0];
    const { edition, workIdentifier } = readAttributes(file);
    const attributes = {
      collection: corpus.collection,
      edition,
      editors: editors.length > 0 ? editors.join(", ") : undefined,
      print_year: printYear === undefined ? undefined : Number(printYear),
      publisher: readFirst("publisher"),
      work_identifier: workIdentifier,
    };
    const frontmatter = {
      author: authorSlug,
      ..._.omitBy(attributes, (value) => value === undefined),
      type: "text",
    };
    return {
      ...frontmatter,
      text_metadata: { source_url: this.buildFileUrl(corpus, path) },
    };
  }

  /**
   * Loads one stored file, marking one that cannot be read.
   *
   * @returns Whether it was read.
   * @throws When the database failed, not the file.
   */
  private async tryFile(load: TeiLoad, xmlPath: string): Promise<boolean> {
    try {
      await this.loadFile(load, xmlPath);
      return true;
    } catch (error: unknown) {
      if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
      load.library.unreadable.add(xmlPath);
      this.logger.warn("📜 Failed processing", undefined, {
        reason: String(error),
        xmlPath,
      });
      return false;
    }
  }

  // 🌎 Public Methods

  /**
   * Stores every text of the corpus from `start` to `end`, in path order.
   *
   * @throws When the tree cannot be listed, or none of the files was stored.
   */
  public async download(
    corpus: TeiCorpus,
    range: LibrarySourceRange,
  ): Promise<void> {
    const { source } = corpus;
    const xmlPaths = this.ingestionRunService.selectRange(
      await this.fetchTextPaths(corpus),
      (path) => path,
      range,
    );
    this.logger.info("🗂️ Found Latin XML files", undefined, {
      count: xmlPaths.length,
      source,
    });

    const outcomes: boolean[] = [];
    for (const xmlPath of xmlPaths) {
      this.logger.info("📍 Reached position", undefined, { position: xmlPath });
      outcomes.push(await this.downloadFile(corpus, xmlPath));
    }
    this.ingestionRunService.assertAnyStored(source, outcomes);
  }

  /** Loads the texts of every stored file, marking those it cannot read. */
  public async load(load: TeiLoad): Promise<void> {
    const { corpus, library } = load;
    const { source } = corpus;
    const paths = await this.librarySourcesService.listPaths(source);
    const xmlPaths = paths.filter((path) => path.endsWith(".xml"));
    if (xmlPaths.length === 0) {
      library.unreadable.add("no stored XML file");
      this.logger.error(
        `📁 Found no stored XML files. Did you run the ${source} command first?`,
      );
      return;
    }

    const total = xmlPaths.length;
    this.logger.info("🗂️ Found stored Latin XML files", undefined, {
      count: total,
      source,
    });
    for (const [index, xmlPath] of xmlPaths.entries()) {
      this.logger.info("📜 Starting processing", undefined, { xmlPath });
      if (!(await this.tryFile(load, xmlPath))) continue;
      this.logger.info("📜 Completed processing", undefined, {
        current: index + 1,
        percent: Number((((index + 1) / total) * 100).toFixed(2)),
        total,
        xmlPath,
      });
    }
  }
}
