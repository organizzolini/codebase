import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { CSEL_CORPUS } from "./corpus-scriptorum-ecclesiasticorum-latinorum.constants";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";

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
    private readonly teiSourcesService: TeiSourcesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(
      CorpusScriptorumEcclesiasticorumLatinorumCommand.name,
    );
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
    await this.teiSourcesService.download(CSEL_CORPUS, options);

    this.logger.info("📥 Downloaded CSEL source files");
  }
}
