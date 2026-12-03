import { setImmediate } from "node:timers/promises";

import { Readability } from "@mozilla/readability";
import { Injectable } from "@nestjs/common";
import { JSDOM, VirtualConsole } from "jsdom";

import { LoggerService } from "@codebase/observability";

import { READABILITY_EXTRACTOR_NAME } from "./source-extraction.constants";
import { renderNodeAsText } from "./source-extraction.utilities";

import type {
  ExtractedSource,
  SourceExtractor,
  SourcePage,
} from "./source-extraction.types";

/**
 * Extracts a page's main text with Mozilla's Readability on jsdom. Nothing on
 * the page runs: jsdom executes no scripts and loads no resources by default.
 */
@Injectable()
export class SourceExtractionService implements SourceExtractor {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(SourceExtractionService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly name = READABILITY_EXTRACTOR_NAME;

  // 🔏 Private Methods

  /** Parses the page and renders its article, closing the window either way. */
  private read(page: SourcePage): ExtractedSource | undefined {
    const dom = new JSDOM(page.html, {
      url: page.url,
      virtualConsole: new VirtualConsole(),
    });

    try {
      // The serializer replaces `innerHTML`, so `content` is already the text.
      const article = new Readability<string>(dom.window.document, {
        serializer: renderNodeAsText,
      }).parse();
      const text = article?.content ?? "";

      return text === "" ? undefined : { text, title: article?.title ?? "" };
    } finally {
      dom.window.close();
    }
  }

  /** Reads the page; a page that cannot be read is logged and gives nothing. */
  private readOrWarn(page: SourcePage): ExtractedSource | undefined {
    try {
      return this.read(page);
    } catch (error) {
      this.logger.warn(
        `⚠️ Failed extracting ${page.url}: ${error instanceof Error ? error.message : String(error)}`,
      );

      return undefined;
    }
  }

  // 🌎 Public Methods

  /** Returns the page's text and title, or `undefined` for a page with neither. */
  async extract(page: SourcePage): Promise<ExtractedSource | undefined> {
    // Parsing is synchronous; yielding first keeps twelve parses in a row from
    // starving the downloads still in flight.
    await setImmediate();

    return this.readOrWarn(page);
  }
}
