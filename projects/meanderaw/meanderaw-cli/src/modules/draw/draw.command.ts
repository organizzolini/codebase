import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { CODE_FORMAT_PATTERN } from "@codebase/meanderaw-core";
import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { CharacteristicsService } from "../characteristics/characteristics.service";

import { IncompleteCodeDrawingError } from "./draw.constants";
import { DrawCodeService } from "./modules/draw-code/draw-code.service";
import { DrawRunService } from "./modules/draw-run/draw-run.service";

import type { DrawCommandOptions } from "./draw.types";

/**
 * Draws meanders into the Postgres database `MEANDERAW_POSTGRES_DATABASE` names.
 *
 * - **`draw`** runs a full draw run through {@link DrawRunService}.
 * - **`draw --rows <n> --columns <n> --code <code>`** persists one meander.
 */
@Command({
  description:
    "Draw meanders into the Postgres database MEANDERAW_POSTGRES_DATABASE names: with no flag, draw every meander the application can draw into it (the whole lattice's unit space, enumerated and measured by each meander's own structure, plus the historical corpus's hardcoded constants beyond the enumeration's budget); with --rows, --columns, and --code, draw that one",
  name: "draw",
  options: { isDefault: true },
})
@Injectable()
export class DrawCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DrawCodeService)
    private readonly drawCodeService: DrawCodeService,
    @Inject(DrawRunService)
    private readonly drawRunService: DrawRunService,
    @Inject(CharacteristicsService)
    private readonly characteristicsService: CharacteristicsService,
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(DrawCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Decodes, measures, and persists the one meander `--rows`, `--columns`, and
   * `--code` name, refusing the request when `--rows` or `--columns` is missing.
   */
  private async runCodeDrawing(
    code: string,
    rows: number | undefined,
    columns: number | undefined,
  ): Promise<void> {
    if (
      !CODE_FORMAT_PATTERN.test(code) &&
      (rows === undefined || columns === undefined)
    ) {
      throw new IncompleteCodeDrawingError();
    }

    const meander = await this.drawCodeService.draw({ code, columns, rows });

    this.logger.log("✨ Generated a meander by code", undefined, {
      id: meander.id,
    });
  }

  // 🌎 Public Methods

  /**
   * Parses `--code`, passed through unchanged. `CodeService.parse` refuses a
   * non-hexadecimal character or a length that disagrees with the shape.
   */
  @Option({
    description:
      "Hexadecimal Code a meander's per-point direction bits are decoded from, one character per interior lattice point — draws that one meander and writes it to the database",
    flags: "--code <code>",
  })
  parseCode(value: string): string {
    return value;
  }

  /** Parses `--columns` as an integer, used only with `--code`. */
  @Option({
    description: "Column count of one --code drawing",
    flags: "--columns <columns>",
  })
  parseColumns(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--rows` as an integer, used only with `--code`. Optional, since a draw run names no row count. */
  @Option({
    description: "Row count of one --code drawing, controlling grid density",
    flags: "-r, --rows <rows>",
  })
  parseRows(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Syncs the characteristic catalog, then draws every meander, or the one `--code` names. */
  async run(
    _passedParameters: string[],
    options: DrawCommandOptions,
  ): Promise<void> {
    await this.databaseService.syncCharacteristics(
      this.characteristicsService.catalog(),
    );

    if (options.code === undefined) {
      await this.drawRunService.run();

      return;
    }

    await this.runCodeDrawing(options.code, options.rows, options.columns);
  }
}
