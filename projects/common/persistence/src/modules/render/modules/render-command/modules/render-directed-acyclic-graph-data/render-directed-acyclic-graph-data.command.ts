import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { RenderService } from "../../../../render.service";
import { RenderEdgesService } from "../../../render-edges/render-edges.service";
import { RenderEntitiesService } from "../../../render-entities/render-entities.service";
import { RenderNodesService } from "../../../render-nodes/render-nodes.service";
import {
  RENDER_DRY_RUN_OPTION,
  RENDER_ENTITIES_OPTION,
  RENDER_FILTER_OPTION,
  RENDER_OUTPUT_JSON_OPTION,
  RENDER_OUTPUT_MARKDOWN_OPTION,
  RENDER_OVERWRITE_OPTION,
  RENDER_PAGE_OPTION,
  RENDER_SCHEMA_OPTION,
  RENDER_SORT_OPTION,
  RENDER_SOURCE_URI_OPTION,
  RENDER_TRUNCATE_BREADTH_OPTION,
  RENDER_TRUNCATE_DEPTH_OPTION,
} from "../../../render-options/render-options.constants";
import { RenderOptionsService } from "../../../render-options/render-options.service";
import { RENDER_COMMAND_HELP_CONFIGURATION } from "../../render-command.constants";
import { RenderCommandService } from "../../render-command.service";

import {
  RENDER_DIRECTED_ACYCLIC_GRAPH_DATA_DESCRIPTION,
  RENDER_DIRECTED_ACYCLIC_GRAPH_DATA_DIRECTION,
} from "./render-directed-acyclic-graph-data.constants";

import type { GraphCommandOptions } from "../../../render-options/render-options.types";
import type {
  RenderCommandCommander,
  RenderCommandEntity,
} from "../../render-command.types";

/**
 * Reads a `@DirectedAcyclicGraph` entity's edges from a database and prints them as a Mermaid
 * flowchart on stdout, or writes them to the files named, with warnings on
 * stderr. Every option is validated before any entity file is imported or any
 * connection opens.
 */
@Command({
  description: RENDER_DIRECTED_ACYCLIC_GRAPH_DATA_DESCRIPTION,
  name: "render-directed-acyclic-graph-data",
})
@Injectable()
export class RenderDirectedAcyclicGraphDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly reader: RenderEdgesService,
    private readonly renderCommand: RenderCommandService,
    private readonly renderEntities: RenderEntitiesService,
    private readonly renderNodes: RenderNodesService,
    private readonly renderOptions: RenderOptionsService,
    private readonly renderService: RenderService,
  ) {
    super();
    this.logger.setContext(RenderDirectedAcyclicGraphDataCommand.name);
  }

  // 🔐 Private Fields

  private readonly decorator = "@DirectedAcyclicGraph";

  private readonly direction = RENDER_DIRECTED_ACYCLIC_GRAPH_DATA_DIRECTION;

  private readonly entity: RenderCommandEntity = {
    command: "render-directed-acyclic-graph-data",
    kinds: ["directed-acyclic-graph"],
  };

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--dry-run`, which checks the options and connects to no database. */
  @Option(RENDER_DRY_RUN_OPTION)
  parseDryRun(): boolean {
    return true;
  }

  /** Collects each repeated `--entities` glob into one list. */
  @Option(RENDER_ENTITIES_OPTION)
  parseEntities(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Collects each repeated `--filter` into one list, in the order given. */
  @Option(RENDER_FILTER_OPTION)
  parseFilter(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--limit`, the number of root nodes a page holds. */
  @Option({
    description:
      "Root nodes per page, each drawn with every node reachable from it; roots are nodes no kept edge targets, in sort order; every page as its own diagram unless --page. A component with no root is drawn only without --limit. Positive integer",
    flags: "--limit <n>",
  })
  parseLimit(value: string): string {
    return value;
  }

  /** Parses `--output-json`, the file the normalized graph is written to. */
  @Option(RENDER_OUTPUT_JSON_OPTION)
  parseOutputJson(value: string): string {
    return value;
  }

  /** Parses `--output-markdown`, the file the diagram is written to. */
  @Option(RENDER_OUTPUT_MARKDOWN_OPTION)
  parseOutputMarkdown(value: string): string {
    return value;
  }

  /** Parses `--overwrite`, which lets an output file that exists be replaced. */
  @Option(RENDER_OVERWRITE_OPTION)
  parseOverwrite(): boolean {
    return true;
  }

  /** Parses `--page`, the page of `--limit` roots to draw, from 1. */
  @Option(RENDER_PAGE_OPTION)
  parsePage(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--schema`, the schema the entity tables live in. */
  @Option(RENDER_SCHEMA_OPTION)
  parseSchema(value: string): string {
    return value;
  }

  /** Collects each repeated `--sort` into one list of keys, applied in the order given. */
  @Option(RENDER_SORT_OPTION)
  parseSort(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--source-uri`, the database to read from. */
  @Option(RENDER_SOURCE_URI_OPTION)
  parseSourceUri(value: string): string {
    return value;
  }

  /** Parses `--table`, the table to draw when the entities hold several directed acyclic graphs. */
  @Option({
    description:
      "Table of the @DirectedAcyclicGraph entity to draw when --entities match several; unqualified or schema.table",
    flags: "--table <name>",
  })
  parseTable(value: string): string {
    return value;
  }

  /** Parses `--truncate-breadth`, the most children drawn under one node. */
  @Option(RENDER_TRUNCATE_BREADTH_OPTION)
  parseTruncateBreadth(value: string): string {
    return value;
  }

  /** Parses `--truncate-depth`, the deepest level drawn, roots being level 1. */
  @Option(RENDER_TRUNCATE_DEPTH_OPTION)
  parseTruncateDepth(value: string): string {
    return value;
  }

  /** Validates the options, then draws the picked entity. */
  async run(
    _passedParameters: string[],
    options: GraphCommandOptions,
  ): Promise<void> {
    const plan = this.renderOptions.plan(options);
    if (options.dryRun === true) {
      for (const line of this.renderCommand.dryRun(plan, this.decorator)) {
        this.logger.log(line);
      }
      return;
    }
    const { dataSource, picked } = await this.renderEntities.prepareEdge(
      plan,
      this.entity,
    );
    const edge = this.renderEntities.describeEdge(picked);
    const written = await this.renderService.render(plan, {
      dataSource,
      direction: this.direction,
      read: async (paging) => {
        const graph = await this.reader.load(
          dataSource,
          dataSource.getMetadata(picked),
          {
            edge,
            fields: plan.fields,
            filters: plan.filters,
            paging,
            sorts: plan.sorts,
            truncateBreadth: plan.truncateBreadth,
            truncateDepth: plan.truncateDepth,
          },
        );
        return this.renderNodes.relabel(dataSource, graph, { edge, picked });
      },
    });
    for (const line of written) {
      this.logger.log(line);
    }
  }

  /**
   * Sorts the help's options by flag, since commander lists a command's own
   * before the ones it inherits.
   */
  override setCommand(command: RenderCommandCommander): this {
    command.configureHelp(RENDER_COMMAND_HELP_CONFIGURATION);
    return super.setCommand(command);
  }
}
