import { Inject, Injectable } from "@nestjs/common";
import { toString } from "mdast-util-to-string";

import { NumeralsService } from "../../../../../numerals/numerals.service";
import {
  LABEL_PATTERN,
  LEADING_WHITESPACE_PATTERN,
  ROMAN_NUMERAL_PATTERN,
} from "../../literature.constants";

import type { ParsedLabelResult } from "../../literature.types";
import type { Line, Text } from "@codebase/lexico-db";
import type { Paragraph, PhrasingContent, Strong } from "mdast";
import type { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity.js";

/**
 * Turns a paragraph of a stored text into a line, reading its label.
 */
@Injectable()
export class LiteratureLineParsingService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(NumeralsService) private readonly numeralsService: NumeralsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Parses label from strong node during literature ingestion.
   */
  private parseLabelFromStrongNode(
    strongNode: Strong,
    lineNodes: PhrasingContent[],
  ): ParsedLabelResult {
    const rawLabel = toString(strongNode).trim();
    const labelMatch = LABEL_PATTERN.exec(rawLabel);
    if (labelMatch?.[1]) {
      return this.parseStandardLabel(labelMatch, lineNodes);
    }
    return this.parseNonStandardLabel(rawLabel, lineNodes);
  }
  /**
   * Parses non standard label during literature ingestion.
   */
  private parseNonStandardLabel(
    rawLabel: string,
    lineNodes: PhrasingContent[],
  ): ParsedLabelResult {
    let label = `${lineNodes.length + 1}`;
    let resultNodes: PhrasingContent[] = lineNodes.slice(1);
    if (rawLabel.length <= 32) {
      label = ROMAN_NUMERAL_PATTERN.test(rawLabel)
        ? `${this.numeralsService.toDecimal(rawLabel)}`
        : rawLabel;
    } else {
      resultNodes = [{ type: "text", value: `${rawLabel} ` }, ...resultNodes];
    }
    const nextNode = resultNodes[0];
    if (nextNode?.type === "text" && "value" in nextNode) {
      nextNode.value = nextNode.value.replace(LEADING_WHITESPACE_PATTERN, "");
    }
    return { label, lineNodes: resultNodes };
  }
  /**
   * Parses standard label during literature ingestion.
   */
  private parseStandardLabel(
    labelMatch: RegExpExecArray,
    lineNodes: PhrasingContent[],
  ): ParsedLabelResult {
    let label = labelMatch[1] ?? "";
    if (ROMAN_NUMERAL_PATTERN.test(label)) {
      label = `${this.numeralsService.toDecimal(label)}`;
    }
    const remainder = labelMatch[2];
    let resultNodes: PhrasingContent[] = lineNodes.slice(1);
    if (remainder) {
      resultNodes = [{ type: "text", value: `${remainder} ` }, ...resultNodes];
    }
    return { label, lineNodes: resultNodes };
  }

  // 🌎 Public Methods

  /**
   * Builds line entity from paragraph for literature ingestion.
   */
  public buildLineEntityFromParagraph(
    paragraph: Paragraph,
    index: number,
    text: Text,
  ): QueryDeepPartialEntity<Line> {
    let label = `${index + 1}`;
    let lineNodes: PhrasingContent[] = [...paragraph.children];
    const firstNode = lineNodes[0];
    if (firstNode?.type === "strong") {
      const parsed = this.parseLabelFromStrongNode(firstNode, lineNodes);
      label = parsed.label;
      lineNodes = parsed.lineNodes;
    }
    const lineText = toString({ children: lineNodes, type: "paragraph" });
    return {
      author: { id: text.author.id },
      data: lineText,
      index,
      label,
      text: { id: text.id },
    };
  }
}
