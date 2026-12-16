import { CODEPENDIX_GRAPH_TYPES } from "@codependix/interface";
import { Injectable } from "@nestjs/common";

import {
  FORMAT_JSON,
  FORMAT_MARKDOWN,
  GRAPH_TYPE_MARKDOWN_SUBHEADINGS,
} from "../combined-output/combined-output.constants";
import { JSON_INDENTATION } from "../delivery/delivery.constants";

import {
  buildNoPathMessage,
  FORMAT_MERMAID,
  PATH_ARROW,
  PATH_FORMAT_NAMES,
  PATH_MERMAID_HEADER,
} from "./path-report.constants";

import type { PathFormat, PathReportArguments } from "./path-report.types";
import type {
  CombinedPathResults,
  PathQueryResult,
} from "@codependix/interface";

/** Renders path query results as JSON, Markdown, or Mermaid, and reads `--format`. */
@Injectable()
export class PathReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Renders every active graph type's path as Markdown text. */
  private renderMarkdown(results: CombinedPathResults): string {
    const sections: string[] = [];

    for (const graphType of CODEPENDIX_GRAPH_TYPES) {
      const entry = results[graphType];
      if (entry === undefined) continue;

      const heading = `### ${GRAPH_TYPE_MARKDOWN_SUBHEADINGS[graphType]}`;
      const body =
        entry.path === null || entry.path.length === 0
          ? buildNoPathMessage(entry.from, entry.to)
          : entry.path.map((node) => `\`${node}\``).join(PATH_ARROW);

      sections.push(`${heading}\n\n${body}`);
    }

    return sections.join("\n\n");
  }

  /** Renders every active graph type's path as a Mermaid diagram. */
  private renderMermaid(results: CombinedPathResults): string {
    const sections: string[] = [];

    for (const graphType of CODEPENDIX_GRAPH_TYPES) {
      const entry = results[graphType];
      if (entry !== undefined) {
        sections.push(this.renderMermaidSection(entry));
      }
    }

    return sections.join("\n\n");
  }

  /** Renders a single path entry as a Mermaid diagram block or no-path message. */
  private renderMermaidSection(entry: PathQueryResult): string {
    const pathNodes = entry.path;
    if (pathNodes === null || pathNodes.length === 0) {
      return buildNoPathMessage(entry.from, entry.to);
    }

    const lines = [
      "```mermaid",
      PATH_MERMAID_HEADER,
      ...pathNodes.map((node) => `  ${this.toMermaidId(node)}["${node}"]`),
    ];
    for (let index = 0; index + 1 < pathNodes.length; index++) {
      const source = pathNodes[index];
      const target = pathNodes[index + 1];
      if (source !== undefined && target !== undefined) {
        lines.push(
          `  ${this.toMermaidId(source)} --> ${this.toMermaidId(target)}`,
        );
      }
    }
    lines.push("```");

    return lines.join("\n");
  }

  /** Converts a node name to a safe Mermaid identifier. */
  private toMermaidId(name: string): string {
    return name.replaceAll(/[^\dA-Za-z]/gu, "_");
  }

  // 🌎 Public Methods

  /** Renders combined path query results according to the selected format. */
  render(args: PathReportArguments): string {
    if (args.format === FORMAT_JSON) {
      return JSON.stringify(args.results, null, JSON_INDENTATION);
    }

    if (args.format === FORMAT_MERMAID) {
      return this.renderMermaid(args.results);
    }

    return this.renderMarkdown(args.results);
  }

  /**
   * Reads `--format` into what the run prints, falling back to
   * `FORMAT_MARKDOWN` when the flag was left off entirely.
   */
  resolveFormat(value: string | undefined): {
    errors: string[];
    format: PathFormat;
  } {
    if (value === undefined) {
      return { errors: [], format: FORMAT_MARKDOWN };
    }

    const matched = PATH_FORMAT_NAMES.find((name) => name === value);

    if (matched === undefined) {
      return {
        errors: [
          `--format does not accept "${value}". It takes one of ${PATH_FORMAT_NAMES.map((name) => `"${name}"`).join(" and ")}, as in "--format ${FORMAT_MARKDOWN}".`,
        ],
        format: FORMAT_MARKDOWN,
      };
    }

    return { errors: [], format: matched };
  }
}
