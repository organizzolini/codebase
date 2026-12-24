import * as fs from "node:fs/promises";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { corpusScriptorumTreeResponseSchema } from "./corpus-scriptorum-ecclesiasticorum-latinorum.constants";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";
import type { CorpusScriptorumTreeNode } from "./corpus-scriptorum-ecclesiasticorum-latinorum.types";

/**
 * Downloads Latin XML sources from the OpenGreekAndLatin CSEL repository.
 */
@Command({
  description: "Run the corpus-scriptorum-ecclesiasticorum-latinorum command",
  name: "corpus-scriptorum-ecclesiasticorum-latinorum",
})
@Injectable()
export class CorpusScriptorumEcclesiasticorumLatinorumCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(
      CorpusScriptorumEcclesiasticorumLatinorumCommand.name,
    );

    this.errorLogFilePath =
      this.logger.createTimestampedOutputLogFilePath("csel");
  }

  // 🔐 Private Fields

  private readonly errorLogFilePath: string;
  private readonly sourceHost =
    "https://raw.githubusercontent.com/OpenGreekAndLatin/csel-dev/master/";

  // 🔑 Public Fields

  // 🔏 Private Methods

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
      LIBRARY_SOURCES.csel,
      xmlPath,
      content,
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    }); // polite delay
    return true;
  }

  /**
   * Loads the Git tree payload used to discover downloadable XML blobs.
   *
   * @throws When the tree cannot be listed.
   */
  private async fetchTree(
    treeUrl: string,
  ): Promise<CorpusScriptorumTreeNode[]> {
    this.logger.info("🌳 Fetching CSEL tree", undefined, { treeUrl });
    const treeResponse = await fetch(treeUrl);

    if (!treeResponse.ok) {
      throw new Error(
        `Failed fetching the CSEL tree: HTTP ${treeResponse.status.toString()}`,
      );
    }

    const treeData: unknown = await treeResponse.json();
    const parsedTreeResponse =
      corpusScriptorumTreeResponseSchema.safeParse(treeData);
    if (!parsedTreeResponse.success) {
      throw new Error("Failed parsing the CSEL tree response");
    }

    return parsedTreeResponse.data.tree;
  }

  /**
   * The file's XML, or `null` when it cannot be fetched.
   */
  private async fetchXmlFile(xmlPath: string): Promise<null | string> {
    const fileUrl = this.sourceHost + xmlPath;
    try {
      const response = await fetch(fileUrl);
      if (response.ok) return await response.text();
      this.logger.warn("📥 Failed fetching", undefined, { fileUrl });
    } catch (error: unknown) {
      const { logLine } = this.logger.buildErrorLogEntry(xmlPath, error);
      this.logger.error("📥 Failed downloading", String(error), { xmlPath });
      await fs.appendFile(this.errorLogFilePath, logLine);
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
   * Stores every eligible CSEL Latin XML file from `start` to `end`, in path order.
   */
  async run(
    _arguments: string[] = [],
    options: LibrarySourceRange = {},
  ): Promise<void> {
    const tree = await this.fetchTree(
      "https://api.github.com/repos/OpenGreekAndLatin/csel-dev/git/trees/master?recursive=1",
    );
    const xmlPaths = this.librarySourcesService.selectRange(
      tree
        .filter(
          (node) =>
            node.type === "blob" &&
            node.path.startsWith("data/") &&
            node.path.endsWith(".xml") &&
            !node.path.endsWith("__cts__.xml"),
        )
        .map((node) => node.path),
      options,
    );

    this.logger.info("🗂️ Found Latin XML files in CSEL repo", undefined, {
      count: xmlPaths.length,
    });

    const outcomes: boolean[] = [];
    for (const xmlPath of xmlPaths) {
      this.logger.info("📍 Reached position", undefined, {
        position: xmlPath,
      });
      outcomes.push(await this.downloadSourceXmlFile(xmlPath));
    }
    this.librarySourcesService.assertAnyStored(LIBRARY_SOURCES.csel, outcomes);

    this.logger.info("📥 Downloaded CSEL source files");
  }
}
