import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { RenderOptionsParserService } from "./modules/render-options-parser/render-options-parser.service";
import {
  RenderOptionsError,
  renderOptionsOutputDirectoryMessage,
  renderOptionsOutputExistsMessage,
  renderOptionsOutputParentMessage,
  renderOptionsOutputSameFileMessage,
  renderOptionsTableSchemaMessage,
} from "./render-options.constants";

import type { GraphModel } from "../render-mermaid/render-mermaid.types";
import type {
  GraphOptions,
  GraphOutputFile,
  GraphOutputRequest,
  GraphOutputs,
  GraphPlan,
} from "./render-options.types";

/**
 * Validates the connection and entity options every graph command shares,
 * before any entity file is imported or any database is reached.
 */
@Injectable()
export class RenderOptionsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly parser: RenderOptionsParserService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses a directory, an existing file without `--overwrite`, and a parent
   * folder that cannot take a new file.
   */
  private checkOutputFile(
    flag: "--output-json" | "--output-markdown",
    file: string,
    overwrite: boolean,
  ): void {
    if (fs.existsSync(file)) {
      if (fs.statSync(file).isDirectory()) {
        throw new RenderOptionsError(
          renderOptionsOutputDirectoryMessage(flag, file),
        );
      }
      if (!overwrite) {
        throw new RenderOptionsError(renderOptionsOutputExistsMessage(file));
      }
    }
    const parent = this.nearestExistingFolder(path.dirname(file));
    if (!fs.statSync(parent).isDirectory() || !this.isWritable(parent)) {
      throw new RenderOptionsError(
        renderOptionsOutputParentMessage(flag, parent),
      );
    }
  }

  /** Whether the process may write into `target`. */
  private isWritable(target: string): boolean {
    try {
      fs.accessSync(target, fs.constants.W_OK);
      return true;
    } catch {
      return false;
    }
  }

  /** `folder`, or its nearest ancestor that exists; the filesystem root always does. */
  private nearestExistingFolder(folder: string): string {
    let current = folder;
    while (!fs.existsSync(current)) {
      current = path.dirname(current);
    }
    return current;
  }

  /**
   * The table `--table` names, its schema qualifier dropped when it is
   * `schema`.
   * @throws RenderOptionsError when the qualifier names another schema.
   */
  private tableName(
    table: string | undefined,
    schema: string,
  ): string | undefined {
    if (table === undefined) return undefined;
    const dot = table.indexOf(".");
    if (dot === -1) return table;

    const qualifier = table.slice(0, dot);
    if (qualifier !== schema) {
      throw new RenderOptionsError(
        renderOptionsTableSchemaMessage(table, schema),
      );
    }
    return table.slice(dot + 1);
  }

  // 🌎 Public Methods

  /** Dry-run lines naming each output file and whether it is created or replaced. */
  graphOutputDryRunMessages(outputs: GraphOutputs): string[] {
    return this.graphOutputPaths(outputs).map(
      (file) =>
        `🔍 Planning to ${fs.existsSync(file) ? "overwrite" : "create"} ${file}`,
    );
  }

  /** The output files a run writes, in JSON then Markdown order, each absolute. */
  graphOutputPaths(outputs: GraphOutputs): string[] {
    return [outputs.json, outputs.markdown].filter(
      (file): file is string => file !== undefined,
    );
  }

  /**
   * `error` again, with its message's password masked, so a connection failure
   * never shows the password it was made with.
   */
  maskedError(error: unknown, password: string): Error {
    const message = error instanceof Error ? error.message : String(error);
    const masked = new Error(
      this.credentials.maskPostgresCredentials(message, password),
    );
    masked.name = error instanceof Error ? error.name : Error.name;
    return masked;
  }

  /**
   * Validates every option and returns the plan a graph command runs.
   * @throws RenderOptionsError naming the first option that cannot be used.
   */
  plan({
    diagram,
    entities,
    filter,
    iconField,
    limit,
    noteField,
    outputJson,
    outputMarkdown,
    overwrite,
    page,
    rankField,
    schema,
    sort,
    sourceUri,
    table,
    truncateBreadth,
    truncateDepth,
  }: GraphOptions): GraphPlan {
    const required = this.parser.requireGraphOptions({
      entities,
      schema,
      sourceUri,
    });
    const { connection, source } = this.parser.parseGraphSource(
      required.sourceUri,
      required.schema,
    );
    const { filters, sorts } = this.parser.parseGraphRows(filter, sort);
    const drawing = this.parser.parseGraphDrawing({
      diagram,
      iconField,
      noteField,
      rankField,
      truncateBreadth,
      truncateDepth,
    });

    return {
      connection,
      entities: required.entities,
      filters,
      outputs: this.resolveGraphOutputs({
        json: outputJson,
        markdown: outputMarkdown,
        overwrite,
      }),
      paging: this.parser.parseGraphPaging(page, limit),
      sorts,
      source,
      table: this.tableName(table, required.schema),
      ...drawing,
    };
  }

  /** The graph as pretty JSON that parses back to the same model, with a trailing newline. */
  renderGraphJson(graph: GraphModel): string {
    return `${JSON.stringify(graph, null, 2)}\n`;
  }

  /**
   * Resolves output paths against the working directory and checks them before
   * connecting.
   * @throws RenderOptionsError naming the first output that cannot be written.
   */
  resolveGraphOutputs({
    json,
    markdown,
    overwrite = false,
  }: GraphOutputRequest): GraphOutputs {
    const outputs = {
      json: json === undefined ? undefined : path.resolve(json),
      markdown: markdown === undefined ? undefined : path.resolve(markdown),
      overwrite,
    };
    if (outputs.json !== undefined && outputs.json === outputs.markdown) {
      throw new RenderOptionsError(
        renderOptionsOutputSameFileMessage(outputs.json),
      );
    }
    if (outputs.json !== undefined) {
      this.checkOutputFile("--output-json", outputs.json, overwrite);
    }
    if (outputs.markdown !== undefined) {
      this.checkOutputFile("--output-markdown", outputs.markdown, overwrite);
    }
    return outputs;
  }

  /**
   * Writes files through partials beside them, creating folders, so a failed
   * write leaves none behind. Without `overwrite`, refuses a file that now exists.
   */
  writeGraphOutputs(
    files: readonly GraphOutputFile[],
    { overwrite }: { readonly overwrite: boolean },
  ): void {
    const partials = files.map((file) => ({
      ...file,
      partial: `${file.path}.${randomUUID()}.partial`,
    }));
    try {
      for (const { content, partial, path: file } of partials) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(partial, content, "utf8");
      }
      if (!overwrite) {
        for (const { path: file } of partials) {
          if (fs.existsSync(file)) {
            throw new RenderOptionsError(
              renderOptionsOutputExistsMessage(file),
            );
          }
        }
      }
      for (const { partial, path: file } of partials) {
        fs.renameSync(partial, file);
      }
    } catch (error) {
      for (const { partial } of partials) {
        fs.rmSync(partial, { force: true });
      }
      throw error;
    }
  }
}
