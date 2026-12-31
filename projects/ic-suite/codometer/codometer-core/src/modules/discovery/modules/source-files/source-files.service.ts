import { readFileSync } from "node:fs";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import type { ReadEachArguments } from "./source-files.types";

/**
 * Reads source files for analysis, reporting the ones it gives up on.
 */
@Injectable()
export class SourceFilesService {
  // 🏗 Dependency Injection

  constructor(@Inject(LoggerService) private readonly logger: LoggerService) {
    this.logger.setContext(SourceFilesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Hands each file's text to `read`, resolved against the directory. A file that fails is logged and the rest still run.
   */
  readEach(args: ReadEachArguments): void {
    const { files, read, skippedMessage, workingDirectory } = args;

    for (const filePath of files) {
      try {
        read(
          readFileSync(path.resolve(workingDirectory, filePath), "utf8"),
          filePath,
        );
      } catch (error: unknown) {
        this.logger.warn(skippedMessage, undefined, {
          filePath,
          reason: error instanceof Error ? error.message : String(error),
        });
      }
    }
  }
}
