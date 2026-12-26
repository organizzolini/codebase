import { setImmediate } from "node:timers/promises";

import { Readability } from "@mozilla/readability";
import { Injectable } from "@nestjs/common";
import { JSDOM, VirtualConsole } from "jsdom";

import { LoggerService } from "@codebase/observability";

import {
  BLANK_LINE_RUN,
  BLOCK_ELEMENT_NAMES,
  ELEMENT_NODE_TYPE,
  HEADING_ELEMENT_PATTERN,
  HIDDEN_ELEMENT_NAMES,
  READABILITY_EXTRACTOR_NAME,
  SPACES_BEFORE_NEWLINE,
  TABLE_CELL_ELEMENT_NAMES,
  TABLE_CELL_SEPARATOR,
  TEXT_NODE_TYPE,
  WHITESPACE_RUN,
} from "./source-extraction.constants";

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

  /** Whether the element breaks the text around it: any block, and inside a cell a row or cell too. */
  private breaksText(name: string, separator: " " | "\n"): boolean {
    return (
      BLOCK_ELEMENT_NAMES.has(name) ||
      (separator === " " &&
        (name === "TR" || TABLE_CELL_ELEMENT_NAMES.has(name)))
    );
  }

  /** Whether the node is an element. */
  private isElement(node: Node): node is Element {
    return node.nodeType === ELEMENT_NODE_TYPE;
  }

  /** Whether the node is a piece of text. */
  private isText(node: Node): node is Text {
    return node.nodeType === TEXT_NODE_TYPE;
  }

  /** The marker a block starts its line with: `#`s for a heading, `- ` for a list item. */
  private linePrefix(name: string): string {
    const heading = HEADING_ELEMENT_PATTERN.exec(name);

    if (heading) {
      return `${"#".repeat(Number(heading[1]))} `;
    }

    return name === "LI" ? "- " : "";
  }

  /** Parses the page and renders its article, closing the window either way. */
  private read(page: SourcePage): ExtractedSource | undefined {
    const dom = new JSDOM(page.html, {
      url: page.url,
      virtualConsole: new VirtualConsole(),
    });

    try {
      // The serializer replaces `innerHTML`, so `content` is already the text.
      const article = new Readability<string>(dom.window.document, {
        serializer: (node) => this.renderNodeAsText(node),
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

  /** What `separator` puts around a block: a newline in a page, a space in a cell. */
  private writeNode(node: Node, separator: " " | "\n"): string {
    if (this.isText(node)) {
      return node.data.replaceAll(WHITESPACE_RUN, " ");
    }

    if (!this.isElement(node)) {
      return "";
    }

    const name = node.tagName;

    if (HIDDEN_ELEMENT_NAMES.has(name)) {
      return "";
    }

    if (name === "TR" && separator === "\n") {
      return this.writeRow(node);
    }

    if (name === "BR") {
      return separator;
    }

    const content = [...node.childNodes]
      .map((child) => this.writeNode(child, separator))
      .join("");

    return this.breaksText(name, separator)
      ? `${separator}${this.linePrefix(name)}${content.trim()}${separator}`
      : content;
  }

  /** A row's cells, each flattened to one line, between bars. */
  private writeRow(row: Element): string {
    const cells = [...row.children].filter((child) =>
      TABLE_CELL_ELEMENT_NAMES.has(child.tagName),
    );
    const text = cells
      .map((cell) =>
        this.writeNode(cell, " ").replaceAll(WHITESPACE_RUN, " ").trim(),
      )
      .join(TABLE_CELL_SEPARATOR);

    return `\n| ${text} |\n`;
  }

  // 🌎 Public Methods

  /** Returns the page's text and title, or `undefined` for a page with neither. */
  async extract(page: SourcePage): Promise<ExtractedSource | undefined> {
    // Parsing is synchronous; yielding first keeps twelve parses in a row from
    // starving the downloads still in flight.
    await setImmediate();

    return this.readOrWarn(page);
  }

  /**
   * Renders a node as plain text, one line per block, so table cells, list items
   * and headings stay apart.
   */
  public renderNodeAsText(node: Node): string {
    return this.writeNode(node, "\n")
      .replaceAll(SPACES_BEFORE_NEWLINE, "\n")
      .replaceAll(BLANK_LINE_RUN, "\n")
      .trim();
  }
}
