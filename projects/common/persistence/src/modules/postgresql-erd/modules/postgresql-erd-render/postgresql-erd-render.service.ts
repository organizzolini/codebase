import { Injectable } from "@nestjs/common";

import {
  POSTGRESQL_ERD_END_ANCHOR,
  POSTGRESQL_ERD_RELATION_SYMBOLS,
  POSTGRESQL_ERD_START_ANCHOR,
  POSTGRESQL_ERD_TYPE_MAP,
  POSTGRESQL_ERD_VIEW_TITLES,
} from "../../postgresql-erd.constants";
import { PostgresqlErdSectionsService } from "../postgresql-erd-sections/postgresql-erd-sections.service";

import type {
  PostgresqlErdEntityDetails,
  PostgresqlErdModel,
} from "../../postgresql-erd.types";

/**
 * Renders an ERD model as a Mermaid diagram and splices it between the
 * anchors of a Markdown file.
 */
@Injectable()
export class PostgresqlErdRenderService {
  // 🏗 Dependency Injection

  constructor(private readonly sections: PostgresqlErdSectionsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends the marker block after existing prose using its line endings. */
  private appendAnchoredBlock(
    content: string,
    segments: string[],
    block: string,
  ): string {
    const lineBreak = this.findLineBreak(segments);
    const separator = content.endsWith("\n")
      ? lineBreak
      : `${lineBreak}${lineBreak}`;

    return `${content}${separator}${block.replaceAll("\n", lineBreak)}${lineBreak}`;
  }

  /** Finds anchor lines without changing their adjacent line endings. */
  private findAnchorIndexes(segments: string[], anchor: string): number[] {
    return segments.flatMap((segment, index) =>
      index % 2 === 0 && segment.trim() === anchor ? [index] : [],
    );
  }

  /** Finds the unique ordered marker pair, refusing malformed documents. */
  private findAnchorRange(
    segments: string[],
  ): undefined | { endIndex: number; startIndex: number } {
    const startIndexes = this.findAnchorIndexes(
      segments,
      POSTGRESQL_ERD_START_ANCHOR,
    );
    const endIndexes = this.findAnchorIndexes(
      segments,
      POSTGRESQL_ERD_END_ANCHOR,
    );

    if (startIndexes.length === 0 && endIndexes.length === 0) {
      return undefined;
    }

    const [startIndex] = startIndexes;
    const [endIndex] = endIndexes;

    if (
      startIndexes.length !== 1 ||
      endIndexes.length !== 1 ||
      startIndex === undefined ||
      endIndex === undefined ||
      endIndex < startIndex
    ) {
      throw new Error(
        `Markdown must contain one ordered pair of ${POSTGRESQL_ERD_START_ANCHOR} and ${POSTGRESQL_ERD_END_ANCHOR} markers.`,
      );
    }

    return { endIndex, startIndex };
  }

  /** Uses a file's first existing line ending, defaulting to LF. */
  private findLineBreak(segments: string[]): string {
    return (
      segments.find(
        (segment, index) => index % 2 === 1 && segment.length > 0,
      ) ?? "\n"
    );
  }

  /** Narrows the model's union to entities with columns and relations. */
  private isEntityDetails(
    entity: PostgresqlErdModel["entities"][number],
  ): entity is PostgresqlErdEntityDetails {
    return "columns" in entity;
  }

  /** Adds Mermaid's key marker and explicit nullability comment to one column. */
  private renderColumn(
    column: PostgresqlErdEntityDetails["columns"][number],
  ): string {
    const normalizedType = column.type.trim().toLowerCase();
    const type =
      POSTGRESQL_ERD_TYPE_MAP[normalizedType] ??
      (/^[a-z][a-z0-9_-]*$/u.test(normalizedType) ? normalizedType : "string");
    const normalizedName = column.name.replaceAll(/[\r\n]/gu, " ");
    const name = /^[A-Za-z_][A-Za-z0-9_-]*$/u.test(normalizedName)
      ? normalizedName
      : `\`${normalizedName.replaceAll("`", "_")}\``;
    const key = column.primaryKey ? " PK" : "";
    const nullability = column.nullable ? '"nullable"' : '"not nullable"';

    return `    ${type} ${name}${key} ${nullability}`;
  }

  /** Renders the attribute block for a full entity record. */
  private renderEntityDefinition(entity: PostgresqlErdEntityDetails): string {
    const kind =
      entity.kind === undefined
        ? undefined
        : POSTGRESQL_ERD_VIEW_TITLES[entity.kind];
    const title =
      kind === undefined
        ? ""
        : `[${this.renderMermaidEntityName(`${entity.tableName} (${kind})`)}]`;

    return [
      `  ${this.renderMermaidEntityName(entity.tableName)}${title} {`,
      ...entity.columns.map((column) => this.renderColumn(column)),
      "  }",
    ].join("\n");
  }

  /** Quotes entity names with spaces or Mermaid syntax characters. */
  private renderMermaidEntityName(name: string): string {
    if (/^[A-Za-z_][A-Za-z0-9_-]*$/u.test(name)) {
      return name;
    }

    return `"${name.replaceAll(/["%\\\r\n]/gu, "_")}"`;
  }

  /** Quotes relationship labels containing spaces or Mermaid syntax characters. */
  private renderMermaidLabel(label: string): string {
    if (/^[A-Za-z_][A-Za-z0-9_-]*$/u.test(label)) {
      return label;
    }

    return `"${label.replaceAll(/["%\\\r\n]/gu, "_")}"`;
  }

  /** Renders a relation with table-name endpoints and Mermaid cardinality marks. */
  private renderRelationship(
    entity: PostgresqlErdEntityDetails,
    relation: PostgresqlErdEntityDetails["relations"][number],
    entityNames: Map<string, string>,
  ): string {
    const target = entityNames.get(relation.target) ?? relation.target;

    return `  ${this.renderMermaidEntityName(entity.tableName)} ${POSTGRESQL_ERD_RELATION_SYMBOLS[relation.cardinality]} ${this.renderMermaidEntityName(target)} : ${this.renderMermaidLabel(relation.name)}`;
  }

  /** Replaces only the marker-delimited lines, preserving their surrounding text. */
  private replaceAnchoredBlock(
    segments: string[],
    anchorRange: { endIndex: number; startIndex: number },
    block: string,
  ): string {
    const lineBreak = this.findLineBreak(segments);

    return [
      ...segments.slice(0, anchorRange.startIndex),
      block.replaceAll("\n", lineBreak),
      ...segments.slice(anchorRange.endIndex + 1),
    ].join("");
  }

  // 🌎 Public Methods

  /** Returns whether the current markdown exactly matches the generated block. */
  isPostgresqlErdMarkdownCurrent(
    content: string,
    model: PostgresqlErdModel,
  ): boolean {
    return this.splicePostgresqlErdMarkdown(content, model) === content;
  }

  /** Renders the validated model as Mermaid ER diagram source. */
  renderPostgresqlErdModel(model: PostgresqlErdModel): string {
    const entities = model.entities.filter((entity) =>
      this.isEntityDetails(entity),
    );
    const entityNames = new Map<string, string>();

    for (const { name, tableName } of entities) {
      entityNames.set(name, tableName);
      entityNames.set(tableName, tableName);
    }

    const relationships: string[] = [];

    for (const entity of entities) {
      for (const relation of entity.relations) {
        relationships.push(
          this.renderRelationship(entity, relation, entityNames),
        );
      }
    }

    const definitions: string[] = [];

    for (const entity of model.entities) {
      definitions.push(
        this.isEntityDetails(entity)
          ? this.renderEntityDefinition(entity)
          : `  ${this.renderMermaidEntityName(entity.name)}`,
      );
    }

    return [
      "erDiagram",
      "  direction LR",
      ...relationships,
      ...definitions,
    ].join("\n");
  }

  /**
   * Splices a fenced Mermaid diagram into its marker block, or appends the block
   * when the markdown has no anchors.
   */
  splicePostgresqlErdMarkdown(
    content: string | undefined,
    model: PostgresqlErdModel,
  ): string {
    const block = [
      POSTGRESQL_ERD_START_ANCHOR,
      "",
      ...this.sections.renderPostgresqlErdSections(model, (value) =>
        this.renderPostgresqlErdModel(value),
      ),
      "",
      POSTGRESQL_ERD_END_ANCHOR,
    ].join("\n");

    if (content === undefined || content === "") {
      return `${block}\n`;
    }

    const segments = content.split(/(\r?\n)/);
    const anchorRange = this.findAnchorRange(segments);

    if (anchorRange === undefined) {
      return this.appendAnchoredBlock(content, segments, block);
    }

    return this.replaceAnchoredBlock(segments, anchorRange, block);
  }
}
