import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { SKYFIELD_SOURCE_URLS } from "./modules/skyfield-sources/skyfield-sources.constants";
import { SkyfieldService } from "./skyfield.service";

import type { SkyfieldCommandOptions } from "./skyfield.types";

/**
 * Ingests the skyfield caelundas-web draws into the database it reads: the
 * HYG star catalog, and d3-celestial's constellations, their figures and
 * their borders. Each is downloaded unless an option names a local copy. Safe
 * to run again: each run replaces the rows the last one wrote.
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

  // 🌎 Public Methods

  /** Parses `--borders`, the path or URL of d3-celestial's constellations.borders.json. */
  @Option({
    description:
      "Path or URL of d3-celestial's data/constellations.borders.json; downloaded by default",
    flags: "--borders <location>",
  })
  parseBorders(value: string): string {
    return value;
  }

  /** Parses `--constellations`, the path or URL of d3-celestial's constellations.json. */
  @Option({
    description:
      "Path or URL of d3-celestial's data/constellations.json; downloaded by default",
    flags: "--constellations <location>",
  })
  parseConstellations(value: string): string {
    return value;
  }

  /** Parses `--lines`, the path or URL of d3-celestial's constellations.lines.json. */
  @Option({
    description:
      "Path or URL of d3-celestial's data/constellations.lines.json; downloaded by default",
    flags: "--lines <location>",
  })
  parseLines(value: string): string {
    return value;
  }

  /** Parses `--stars`, the path or URL of the HYG database's CSV. */
  @Option({
    description:
      "Path or URL of the HYG database's CSV, such as hygdata_v41.csv; downloaded by default",
    flags: "--stars <location>",
  })
  parseStars(value: string): string {
    return value;
  }

  /** Ingests the four files, downloading each one no option names. */
  async run(
    _passedParameters: string[],
    options: SkyfieldCommandOptions = {},
  ): Promise<void> {
    await this.skyfieldService.ingest({
      ...SKYFIELD_SOURCE_URLS,
      ...options,
    });
  }
}
