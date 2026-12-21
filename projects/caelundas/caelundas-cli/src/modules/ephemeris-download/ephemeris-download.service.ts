import fs from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  EPHEMERIS_DIRECTORY,
  EPHEMERIS_FILENAMES,
  EPHEMERIS_FILES,
  EphemerisFilesMissingError,
  PARTIAL_FILE_SUFFIX,
} from "./ephemeris-download.constants";

import type { EphemerisFilename } from "./ephemeris-download.types";

/**
 * Downloads the Swiss Ephemeris data files. Each file is written to a `.part` file renamed only once whole, so an interrupted download leaves nothing the next run would take as done. Files already present are skipped.
 */
@Injectable()
export class EphemerisDownloadService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(EphemerisDownloadService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fetches one file to `destination`, throwing unless a whole, non-empty file
   * arrives; nothing is written on a dropped connection.
   */
  private async fetchFile(url: string, destination: string): Promise<void> {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Failed to download ${url}: HTTP ${String(response.status)}`,
      );
    }

    const content = Buffer.from(await response.arrayBuffer());

    if (content.length === 0) {
      throw new Error(`Downloaded an empty file from ${url}`);
    }

    const partial = `${destination}${PARTIAL_FILE_SUFFIX}`;

    try {
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(partial, content);
      await rename(partial, destination);
    } catch (error) {
      await rm(partial, { force: true });
      throw error;
    }
  }

  // 🌎 Public Methods

  /**
   * Throws when any data file is missing from `directory`.
   *
   * @throws EphemerisFilesMissingError - Naming each missing file and the
   * command that downloads them.
   */
  public assertEphemerisFilesPresent(
    directory: string = this.resolveEphemerisDirectory(),
  ): void {
    const missing = this.findMissingEphemerisFiles(directory);

    if (missing.length > 0) {
      throw new EphemerisFilesMissingError(directory, missing);
    }
  }

  /** Downloads every data file that is not already present. */
  public async download(): Promise<void> {
    const directory = this.resolveEphemerisDirectory();

    await mkdir(directory, { recursive: true });

    for (const { baseUrl, filename } of EPHEMERIS_FILES) {
      const destination = path.join(directory, filename);

      if (this.isEphemerisFilePresent(destination)) {
        this.logger.info(`⏭️ Skipping ${filename}, which is already there`);
        continue;
      }

      this.logger.info(`💾 Downloading ${filename}`);
      await this.fetchFile(`${baseUrl}/${filename}`, destination);
      this.logger.info(`💾 Downloaded ${filename}`);
    }

    this.logger.info(
      "🧮 Finished downloading every ephemeris file",
      undefined,
      {
        directory,
      },
    );
  }

  /** The data files absent from `directory`, or present but empty. */
  public findMissingEphemerisFiles(directory: string): EphemerisFilename[] {
    return EPHEMERIS_FILENAMES.filter(
      (filename) =>
        !this.isEphemerisFilePresent(path.join(directory, filename)),
    );
  }

  /** Whether `file` exists and holds something: an empty file is a failed download. */
  public isEphemerisFilePresent(file: string): boolean {
    try {
      return fs.statSync(file).size > 0;
    } catch {
      return false;
    }
  }

  /** The absolute directory the data files live in, from the working directory. */
  public resolveEphemerisDirectory(): string {
    return path.resolve(EPHEMERIS_DIRECTORY);
  }
}
