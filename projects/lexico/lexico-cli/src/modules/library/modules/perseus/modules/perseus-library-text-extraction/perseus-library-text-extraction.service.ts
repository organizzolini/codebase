import { Inject, Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";
import _ from "lodash";

import { LibraryService } from "../../../../library.service";

import type { TeiText } from "../../../tei-sources/tei-sources.types";
import type { AnyNode } from "domhandler";

/**
 * Extracts and normalizes nested text parts from Perseus XML documents.
 */
@Injectable()
export class PerseusLibraryTextExtractionService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LibraryService) private readonly libraryService: LibraryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Collects normalized paragraph text from Perseus XML elements.
   */
  private collectParagraphsFromElements(
    elements: cheerio.Cheerio<AnyNode>,
    $: cheerio.CheerioAPI,
  ): string[] {
    return elements
      .toArray()
      .map((element) => this.readText($(element), $(element).attr("n")))
      .filter((text) => text !== "");
  }

  /**
   * Visits nested Perseus `textpart` children and extracts eligible sections.
   */
  private extractChildTextParts(args: {
    $: cheerio.CheerioAPI;
    children: cheerio.Cheerio<AnyNode>;
    currentPath: string[];
    rawTitle: string;
    texts: TeiText[];
  }): void {
    const { $, children, currentPath, rawTitle, texts } = args;

    children.each((_index: number, child: AnyNode) => {
      const textPartDescriptor = this.getTextPartDescriptor($(child));
      if (!textPartDescriptor) {
        return;
      }

      this.extractTextNodes({
        $,
        $element: textPartDescriptor.element,
        currentPath: [...currentPath, textPartDescriptor.partName],
        currentTitle: textPartDescriptor.partTitle,
        rawTitle,
        texts,
      });
    });
  }

  /**
   * Returns the normalized descriptor for a child text part or nothing when skipped.
   */
  private getTextPartDescriptor(childElement: cheerio.Cheerio<AnyNode>):
    | undefined
    | {
        element: cheerio.Cheerio<AnyNode>;
        partName: string;
        partTitle: string;
      } {
    const subtype = childElement.attr("subtype") || "section";
    const n = childElement.attr("n") || "";

    if (this.shouldSkipTextPart(subtype, n)) {
      return undefined;
    }

    return {
      element: childElement,
      partName: _.kebabCase(n ? `${subtype} ${n}` : subtype),
      partTitle: n ? `${_.startCase(subtype)} ${n}` : _.startCase(subtype),
    };
  }

  /**
   * Adds the text of a part that holds no other part.
   */
  private processLeafTextPart(args: {
    $: cheerio.CheerioAPI;
    $element: cheerio.Cheerio<AnyNode>;
    currentPath: string[];
    currentTitle: string;
    rawTitle: string;
    texts: TeiText[];
  }): void {
    const { $, $element, currentPath } = args;
    const paragraphs = this.collectParagraphsFromElements(
      $element.find("p, l"),
      $,
    );

    this.pushText(
      args,
      paragraphs.length > 0 ? paragraphs : [this.readText($element)],
      currentPath,
    );
  }

  /**
   * Recurses into child text parts and writes direct child paragraphs.
   */
  private processTextPartChildren(args: {
    $: cheerio.CheerioAPI;
    $element: cheerio.Cheerio<AnyNode>;
    children: cheerio.Cheerio<AnyNode>;
    currentPath: string[];
    currentTitle: string;
    rawTitle: string;
    texts: TeiText[];
  }): void {
    const { $, $element } = args;

    this.extractChildTextParts(args);

    this.pushText(
      args,
      this.collectParagraphsFromElements($element.children("p, l"), $),
      [...args.currentPath, "index"],
    );
  }

  /**
   * Adds paragraphs as one text, unless they hold no words.
   */
  private pushText(
    args: {
      currentPath: string[];
      currentTitle: string;
      rawTitle: string;
      texts: TeiText[];
    },
    paragraphs: string[],
    path: string[],
  ): void {
    if (!this.libraryService.hasValidTextContent(paragraphs)) {
      return;
    }

    args.texts.push({
      content: paragraphs.join("\n\n"),
      path: path.join("/"),
      title: args.currentPath.length > 1 ? args.currentTitle : args.rawTitle,
    });
  }

  /**
   * Reads an element's words without its notes, after its number if it has one.
   */
  private readText($element: cheerio.Cheerio<AnyNode>, number = ""): string {
    const $clone = $element.clone();
    $clone.find("note, app, rdg, lem, sic, orig, abbr").remove();

    const text = $clone.text().trim();
    return this.libraryService
      .formatLineNumber(text && number ? `**${number}** ${text}` : text)
      .replaceAll(/\s+/g, " ");
  }

  /**
   * Returns whether a nested text part should be skipped.
   */
  private shouldSkipTextPart(subtype: string, n: string): boolean {
    const skipKeywords = [
      "front",
      "preface",
      "introduction",
      "cast",
      "subject",
      "index",
    ];

    return skipKeywords.some(
      (keyword) =>
        subtype.toLowerCase().includes(keyword) ||
        n.toLowerCase().includes(keyword),
    );
  }

  // 🌎 Public Methods

  /**
   * Adds the texts of nested Perseus `textpart` elements.
   */
  public extractTextNodes(args: {
    $: cheerio.CheerioAPI;
    $element: cheerio.Cheerio<AnyNode>;
    currentPath: string[];
    currentTitle: string;
    rawTitle: string;
    texts: TeiText[];
  }): void {
    const { $, $element, currentPath, currentTitle, rawTitle, texts } = args;
    const children = $element.children("div[type='textpart']");

    if (children.length > 0) {
      this.processTextPartChildren({
        $,
        $element,
        children,
        currentPath,
        currentTitle,
        rawTitle,
        texts,
      });
      return;
    }

    this.processLeafTextPart({
      $,
      $element,
      currentPath,
      currentTitle,
      rawTitle,
      texts,
    });
  }
}
