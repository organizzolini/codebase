import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { RenderService } from "../../render.service";
import { RENDER_COMMAND_HELP_CONFIGURATION } from "../render-command/render-command.constants";
import { RenderCommandService } from "../render-command/render-command.service";
import { RenderEntitiesService } from "../render-entities/render-entities.service";
import {
  RENDER_DIAGRAM_OPTION,
  RENDER_DRY_RUN_OPTION,
  RENDER_ENTITIES_OPTION,
  RENDER_ICON_FIELD_OPTION,
  RENDER_NOTE_FIELD_OPTION,
  RENDER_OUTPUT_JSON_OPTION,
  RENDER_OUTPUT_MARKDOWN_OPTION,
  RENDER_OVERWRITE_OPTION,
  RENDER_PAGE_OPTION,
  RENDER_RANK_FIELD_OPTION,
  RENDER_SCHEMA_OPTION,
  RENDER_SOURCE_URI_OPTION,
} from "../render-options/render-options.constants";
import { RenderOptionsService } from "../render-options/render-options.service";

import { RenderTreesService } from "./modules/render-trees/render-trees.service";
import {
  RENDER_TREE_DATA_DESCRIPTION,
  RENDER_TREE_DATA_DIRECTION,
} from "./render-tree-data.constants";

import type { RenderCommandCommander } from "../render-command/render-command.types";
import type { GraphCommandOptions } from "../render-options/render-options.types";

/**
 * Reads a `@Tree` entity's rows from a database and prints them as a Mermaid
 * flowchart on stdout, or writes them to the files named, with warnings on
 * stderr. Every option is validated before any entity file is imported or any
 * connection opens.
 */
@Command({
  description: RENDER_TREE_DATA_DESCRIPTION,
  name: "render-tree-data",
})
@Injectable()
export class RenderTreeDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly reader: RenderTreesService,
    private readonly renderCommand: RenderCommandService,
    private readonly renderEntities: RenderEntitiesService,
    private readonly renderOptions: RenderOptionsService,
    private readonly renderService: RenderService,
  ) {
    super();
    this.logger.setContext(RenderTreeDataCommand.name);
  }

  // 🔐 Private Fields

  private readonly decorator = "@Tree";

  private readonly direction = RENDER_TREE_DATA_DIRECTION;

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--diagram`, the Mermaid diagram to draw: a flowchart or a file tree. */
  @Option(RENDER_DIAGRAM_OPTION)
  parseDiagram(value: string): string {
    return value;
  }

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
  @Option({
    description:
      "Keep rows matching column<op>value, e.g. --filter name~=Inbox; repeat and all must match. Operators: = (equal), != (not equal), ~= (contains, case-sensitive), < and > (numeric or date columns only). A matching row keeps its ancestors and its descendants",
    flags: "--filter <expression>",
  })
  parseFilter(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--icon-field`, the property holding each row's lucide icon slug. */
  @Option(RENDER_ICON_FIELD_OPTION)
  parseIconField(value: string): string {
    return value;
  }

  /** Parses `--limit`, the number of root nodes a page holds. */
  @Option({
    description:
      "Root nodes per page, each drawn with its descendants, in sort order; every page as its own diagram unless --page. Positive integer",
    flags: "--limit <n>",
  })
  parseLimit(value: string): string {
    return value;
  }

  /** Parses `--note-field`, the property holding each row's note. */
  @Option(RENDER_NOTE_FIELD_OPTION)
  parseNoteField(value: string): string {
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

  /** Parses `--rank-field`, the property holding each row's place among its siblings. */
  @Option(RENDER_RANK_FIELD_OPTION)
  parseRankField(value: string): string {
    return value;
  }

  /** Parses `--schema`, the schema the entity tables live in. */
  @Option(RENDER_SCHEMA_OPTION)
  parseSchema(value: string): string {
    return value;
  }

  /** Collects each repeated `--sort` into one list of keys, applied in the order given. */
  @Option({
    description:
      "Sort siblings by column[:asc|desc], e.g. --sort name:desc; repeat for several keys, applied in order. Applied before --truncate-depth and --truncate-breadth cut the tree",
    flags: "--sort <expression>",
  })
  parseSort(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--source-uri`, the database to read from. */
  @Option(RENDER_SOURCE_URI_OPTION)
  parseSourceUri(value: string): string {
    return value;
  }

  /** Parses `--table`, the table to draw when the entities hold several trees. */
  @Option({
    description:
      "Table of the tree to draw when --entities match several; unqualified or schema.table",
    flags: "--table <name>",
  })
  parseTable(value: string): string {
    return value;
  }

  /** Parses `--truncate-breadth`, the most children drawn under one node. */
  @Option({
    description:
      "Most children drawn under any one node; the rest become one '… K more' node and a warning. Roots are never capped. Positive integer",
    flags: "--truncate-breadth <n>",
  })
  parseTruncateBreadth(value: string): string {
    return value;
  }

  /** Parses `--truncate-depth`, the deepest level drawn, roots being level 1. */
  @Option({
    description:
      "Deepest level drawn, with roots at level 1; children below it become one '… K more' node and a warning. Positive integer",
    flags: "--truncate-depth <n>",
  })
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
    const { dataSource, picked } = await this.renderEntities.prepareTree(plan);
    const written = await this.renderService.render(plan, {
      dataSource,
      direction: this.direction,
      read: async (paging) =>
        this.reader.load(dataSource, dataSource.getMetadata(picked), {
          fields: plan.fields,
          filters: plan.filters,
          paging,
          sorts: plan.sorts,
          truncateBreadth: plan.truncateBreadth,
          truncateDepth: plan.truncateDepth,
        }),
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
