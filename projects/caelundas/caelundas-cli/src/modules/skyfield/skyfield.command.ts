import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { SkyfieldSourceError } from "./skyfield.constants";
import { SkyfieldService } from "./skyfield.service";

import type { SkyfieldCommandOptions, SkyfieldFiles } from "./skyfield.types";

/**
 * Ingests the skyfield caelundas-web draws into the database it reads: the
 * HYG star catalog, and d3-celestial's constellations, their figures and
 * their borders, each from a file downloaded beforehand. Safe to run again: each run
 * replaces the rows the last one wrote.
 */
@Command({
  description:
    "Ingest the star catalog, the constellation figures and borders the web calendar's skyfield draws",
  name: "skyfield",
})
@Injectable()
export class SkyfieldCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly skyfieldService: SkyfieldService,
  ) {
    super();
    this.logger.setContext(SkyfieldCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The three paths, or an error naming the first option missing.
   *
   * @throws SkyfieldSourceError when an option is missing.
   */
  private requireFiles(options: SkyfieldCommandOptions): SkyfieldFiles {
    const { borders, constellations, lines, stars } = options;

    if (
      stars === undefined ||
      constellations === undefined ||
      lines === undefined ||
      borders === undefined
    ) {
      throw new SkyfieldSourceError(
        "Pass --stars, --constellations, --lines and --borders, the paths of the downloaded HYG CSV and d3-celestial's constellations.json, constellations.lines.json and constellations.borders.json",
      );
    }

    return { borders, constellations, lines, stars };
  }

  // 🌎 Public Methods

  /** Parses `--borders`, the path of d3-celestial's constellations.borders.json. */
  @Option({
    description: "Path of d3-celestial's data/constellations.borders.json",
    flags: "--borders <path>",
  })
  parseBorders(value: string): string {
    return value;
  }

  /** Parses `--constellations`, the path of d3-celestial's constellations.json. */
  @Option({
    description: "Path of d3-celestial's data/constellations.json",
    flags: "--constellations <path>",
  })
  parseConstellations(value: string): string {
    return value;
  }

  /** Parses `--lines`, the path of d3-celestial's constellations.lines.json. */
  @Option({
    description: "Path of d3-celestial's data/constellations.lines.json",
    flags: "--lines <path>",
  })
  parseLines(value: string): string {
    return value;
  }

  /** Parses `--stars`, the path of the HYG database's CSV. */
  @Option({
    description: "Path of the HYG database's CSV, such as hygdata_v41.csv",
    flags: "--stars <path>",
  })
  parseStars(value: string): string {
    return value;
  }

  /** Ingests the three files. */
  async run(
    _passedParameters: string[],
    options: SkyfieldCommandOptions = {},
  ): Promise<void> {
    await this.skyfieldService.ingest(this.requireFiles(options));
  }
}
