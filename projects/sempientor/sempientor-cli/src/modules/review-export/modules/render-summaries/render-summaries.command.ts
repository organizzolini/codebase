import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorRenderSummariesService } from "@codebase/sempientor-core";

import { DEFAULT_SUMMARIES_OUTPUT_DIRECTORY } from "./render-summaries.constants";

import type { RenderSummariesCommandOptions } from "./render-summaries.types";

/**
 * Writes one Markdown summary per survey, and an index of them, to a folder:
 * how many candidates each survey generated and how each assay narrowed them.
 * It logs how many surveys it summarized.
 */
@Command({
  description: `Render a Markdown summary of every survey, with the candidates it generated and how each assay narrowed them, and an index.md, to ${DEFAULT_SUMMARIES_OUTPUT_DIRECTORY} unless --output-directory names another folder. Any existing file is refused, and nothing is written, unless --overwrite. It reads only the database, so running it again on the same data writes the same files`,
  name: "render-summaries",
})
@Injectable()
export class RenderSummariesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorRenderSummariesService)
    private readonly renderService: SempientorRenderSummariesService,
  ) {
    super();
    this.logger.setContext(RenderSummariesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a file is already there; only a missing one is absent, any other error is thrown. */
  private async exists(file: string): Promise<boolean> {
    try {
      await access(file);

      return true;
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return false;
      }

      throw error;
    }
  }

  // 🌎 Public Methods

  /** Parses `--output-directory`, the folder to write, passed through unchanged. */
  @Option({
    description: `The folder to write the summaries to, ${DEFAULT_SUMMARIES_OUTPUT_DIRECTORY} by default`,
    flags: "-d, --output-directory <directory>",
  })
  parseOutputDirectory(value: string): string {
    return value;
  }

  /** Parses `--overwrite`, a flag. */
  @Option({
    description: "Replace summary files that already exist",
    flags: "--overwrite",
  })
  parseOverwrite(): boolean {
    return true;
  }

  /** Renders the summaries to the folder, refusing any existing file unless `--overwrite`, and logs how many surveys it wrote. */
  async run(
    _passedParameters: string[],
    options: RenderSummariesCommandOptions,
  ): Promise<void> {
    const { outputDirectory = DEFAULT_SUMMARIES_OUTPUT_DIRECTORY, overwrite } =
      options;
    const { count, files } = await this.renderService.renderSummaries();
    const targets = files.map(({ name, text }) => ({
      file: path.join(outputDirectory, name),
      text,
    }));

    if (overwrite !== true) {
      const checked = await Promise.all(
        targets.map(async ({ file }) => ({
          exists: await this.exists(file),
          file,
        })),
      );
      const present = checked
        .filter(({ exists }) => exists)
        .map(({ file }) => file);

      if (present.length > 0) {
        throw new Error(
          `${present.join(", ")} already exist; pass --overwrite to replace them`,
        );
      }
    }

    await mkdir(outputDirectory, { recursive: true });

    for (const { file, text } of targets) {
      await writeFile(file, text, "utf8");
    }

    this.logger.log("📋 Rendered the survey summaries", undefined, {
      count,
      outputDirectory,
    });
  }
}
