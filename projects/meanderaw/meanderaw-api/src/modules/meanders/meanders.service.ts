import { BadRequestException, Inject, Injectable } from "@nestjs/common";

import { CodeService, DrawingService } from "@codebase/meanderaw-core";

import {
  DEFAULT_SVG_REPEATS,
  MAXIMUM_SVG_REPEATS,
  svgRepeatsSchema,
} from "./meanders.constants";

import type { MeanderEntity } from "./meanders.entities";
import type { GraphQLData } from "@codebase/interface";

/** Draws meanders. */
@Injectable()
export class MeandersService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CodeService) private readonly codeService: CodeService,
    @Inject(DrawingService) private readonly drawingService: DrawingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The meander's drawing, the SVG document the CLI draws for its Code, with
   * its tile repeated `repeats` times across, from 1 to 24.
   */
  draw(
    meander: GraphQLData<MeanderEntity>,
    repeats = DEFAULT_SVG_REPEATS,
  ): string {
    const parsed = svgRepeatsSchema.safeParse(repeats);

    if (!parsed.success) {
      throw new BadRequestException(
        `Repeats must be a whole number from 1 to ${MAXIMUM_SVG_REPEATS}.`,
      );
    }

    const code = this.codeService.parse(
      meander.code,
      meander.rows,
      meander.columns,
    );

    return this.drawingService.render({
      ...code,
      repeats: code.repeats * parsed.data,
    });
  }
}
