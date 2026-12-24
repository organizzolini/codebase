import * as fs from "node:fs/promises";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { perseusTreeResponseSchema } from "./perseus.constants";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";
import type { PerseusTreeNode } from "./perseus.types";

/**
 * Downloads Latin XML sources from the Perseus canonical-latinLit repository.
 */
@Command({
  description: "Run the perseus command",
  name: "perseus",
})
@Injectable()
export class PerseusCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PerseusCommand.name);

    this.errorLogFilePath =
      this.logger.createTimestampedOutputLogFilePath("perseus");
  }

  // 🔐 Private Fields

  private readonly errorLogFilePath: string;
  private readonly sourceHost =
    "https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/";

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Append source download error log for Perseus source ingestion.
   */
  private async appendSourceDownloadErrorLog(
    xmlPath: string,
    error: unknown,
  ): Promise<void> {
    const { logLine } = this.logger.buildErrorLogEntry(xmlPath, error);
    this.logger.error("📥 Failed downloading", String(error), { xmlPath });
    await fs.appendFile(this.errorLogFilePath, logLine);
  }

  /**
   * Fetches one XML file and stores it. A failed fetch keeps the stored row.
   *
   * @returns Whether it was stored.
   */
  private async downloadSourceXmlFile(xmlPath: string): Promise<boolean> {
    this.logger.info("📥 Downloading", undefined, { xmlPath });
    const content = await this.fetchXmlFile(xmlPath);
    if (content === null) return false;
    // Outside the fetch's catch: a database that cannot save stops the run.
    await this.librarySourcesService.save(
      LIBRARY_SOURCES.perseus,
      xmlPath,
      content,
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    return true;
  }

  /**
   * Fetch source xml paths for Perseus source ingestion.
   *
   * @throws When the tree cannot be listed.
   */
  private async fetchSourceXmlPaths(): Promise<string[]> {
    const treeUrl =
      "https://api.github.com/repos/PerseusDL/canonical-latinLit/git/trees/master?recursive=1";
    this.logger.info("🌳 Fetching Perseus tree", undefined, { treeUrl });
    const treeResponse = await fetch(treeUrl);
    if (!treeResponse.ok) {
      throw new Error(
        `Failed fetching the Perseus tree: HTTP ${treeResponse.status.toString()}`,
      );
    }
    const treeData: unknown = await treeResponse.json();
    const parsedTreeResponse = perseusTreeResponseSchema.safeParse(treeData);
    if (!parsedTreeResponse.success) {
      throw new Error("Failed parsing the Perseus tree response");
    }

    const treeNodes: PerseusTreeNode[] = parsedTreeResponse.data.tree;

    return treeNodes
      .filter(
        (node) =>
          node.type === "blob" &&
          node.path.endsWith(".xml") &&
          node.path.includes("-lat"),
      )
      .map((node) => node.path);
  }

  /**
   * The file's XML, or `null` when it cannot be fetched.
   */
  private async fetchXmlFile(xmlPath: string): Promise<null | string> {
    try {
      const response = await fetch(this.sourceHost + xmlPath);
      if (response.ok) return await response.text();
      this.logger.warn("📥 Failed fetching", undefined, {
        fileUrl: this.sourceHost + xmlPath,
      });
    } catch (error: unknown) {
      await this.appendSourceDownloadErrorLog(xmlPath, error);
    }
    return null;
  }

  // 🌎 Public Methods

  /** Bounds the scrape after this file, so ranges can be scraped side by side. */
  @Option({
    description: "The last file path to scrape",
    flags: "--end <path>",
  })
  parseEnd(end: string): string {
    return end;
  }

  /** Bounds the scrape before this file, so a stopped run continues from it. */
  @Option({
    description: "The first file path to scrape",
    flags: "--start <path>",
  })
  parseStart(start: string): string {
    return start;
  }

  /**
   * Stores every eligible Perseus XML file from `start` to `end`, in path order.
   */
  async run(
    _arguments: string[] = [],
    options: LibrarySourceRange = {},
  ): Promise<void> {
    const xmlPaths = this.librarySourcesService.selectRange(
      await this.fetchSourceXmlPaths(),
      options,
    );

    this.logger.info("🗂️ Found Latin XML files in Perseus repo", undefined, {
      count: xmlPaths.length,
    });

    const outcomes: boolean[] = [];
    for (const xmlPath of xmlPaths) {
      this.logger.info("📍 Reached position", undefined, {
        position: xmlPath,
      });
      outcomes.push(await this.downloadSourceXmlFile(xmlPath));
    }
    this.librarySourcesService.assertAnyStored(
      LIBRARY_SOURCES.perseus,
      outcomes,
    );

    this.logger.info("📥 Downloaded Perseus source files");
  }
}
