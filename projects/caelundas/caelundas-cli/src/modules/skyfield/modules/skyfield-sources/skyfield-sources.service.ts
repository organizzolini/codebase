import { readFile } from "node:fs/promises";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { SkyfieldSourceError } from "./skyfield-sources.constants";

import type { SkyfieldFiles, SkyfieldSources } from "../../skyfield.types";

/**
 * Reads the text of the skyfield's four source files. A download is held in
 * memory, never written, so it works on the ingestion Job's read-only disk.
 */
@Injectable()
export class SkyfieldSourcesService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(SkyfieldSourcesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Downloads the text at a URL.
   *
   * @throws SkyfieldSourceError when the server answers with an error.
   */
  private async download(url: string): Promise<string> {
    this.logger.info(`💾 Downloading ${url}`);
    const response = await fetch(url);

    if (!response.ok) {
      throw new SkyfieldSourceError(
        `Failed to download ${url}: HTTP ${String(response.status)}`,
      );
    }

    return response.text();
  }

  /** The text of one source, given as an HTTPS URL or a local path. */
  private async readSource(location: string): Promise<string> {
    return location.startsWith("https://")
      ? this.download(location)
      : readFile(location, "utf8");
  }

  // 🌎 Public Methods

  /** Reads the four sources at once. */
  public async read(files: SkyfieldFiles): Promise<SkyfieldSources> {
    const [borders, constellations, lines, stars] = await Promise.all([
      this.readSource(files.borders),
      this.readSource(files.constellations),
      this.readSource(files.lines),
      this.readSource(files.stars),
    ]);

    return { borders, constellations, lines, stars };
  }
}
