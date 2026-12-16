import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorRenderDictionaryService } from "@codebase/sempientor-core";

import { DEFAULT_DICTIONARY_OUTPUT } from "./render-dictionary.constants";

import type { RenderDictionaryCommandOptions } from "./render-dictionary.types";

/**
 * Writes every recorded coinage to a Markdown dictionary file, alphabetical by
 * word with each definition and derivation, and logs how many coinages and words it holds.
 */
@Command({
  description: `Render every approved reading with a definition as a Markdown dictionary, alphabetical by word, each with its definition and the parts that compose it, to ${DEFAULT_DICTIONARY_OUTPUT} unless --output names another file. An existing file is refused unless --overwrite. It reads only the database, so running it again on the same readings writes the same file`,
  name: "render-dictionary",
})
@Injectable()
export class RenderDictionaryCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorRenderDictionaryService)
    private readonly renderService: SempientorRenderDictionaryService,
  ) {
    super();
    this.logger.setContext(RenderDictionaryCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--output`, the file to write, passed through unchanged. */
  @Option({
    description: `The file to write the dictionary to, ${DEFAULT_DICTIONARY_OUTPUT} by default`,
    flags: "-o, --output <file>",
  })
  parseOutput(value: string): string {
    return value;
  }

  /** Parses `--overwrite`, a flag. */
  @Option({
    description: "Replace the output file if it already exists",
    flags: "--overwrite",
  })
  parseOverwrite(): boolean {
    return true;
  }

  /** Renders the dictionary to the output file and logs how many coinages it lists. */
  async run(
    _passedParameters: string[],
    options: RenderDictionaryCommandOptions,
  ): Promise<void> {
    const { output = DEFAULT_DICTIONARY_OUTPUT, overwrite } = options;
    const { count, headwords, text } =
      await this.renderService.renderDictionary();

    await mkdir(path.dirname(output), { recursive: true });

    try {
      await writeFile(output, text, {
        encoding: "utf8",
        flag: overwrite === true ? "w" : "wx",
      });
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "EEXIST"
      ) {
        throw new Error(
          `${output} already exists; pass --overwrite to replace it`,
          { cause: error },
        );
      }

      throw error;
    }

    this.logger.log("📖 Rendered the coinage dictionary", undefined, {
      count,
      headwords,
      output,
    });
  }
}
