import { Inject, Injectable } from "@nestjs/common";

import { CodeService } from "@codebase/meanderaw-core";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";

import type { CodeObject } from "@codebase/meanderaw-core";
import type { MeanderRecord } from "@codebase/meanderaw-db";

/**
 * Turns one Code into its database row, measured from the same single reading.
 *
 * Shared by `--code` and the draw run. Only nonzero or true Characteristics are
 * stored, in one `characteristics` map.
 */
@Injectable()
export class DrawRecordService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CharacteristicsService)
    private readonly characteristicsService: CharacteristicsService,
    @Inject(CodeService)
    private readonly codeService: CodeService,
  ) {}

  // 🔐 Private Fields

  /** Scores a rotation for {@link CodeService.canonicalRotation}. */
  private readonly scoreTileCrossing = (rotation: CodeObject): number =>
    this.characteristicsService.tileCrossingComponentDeltaCount(rotation);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The rotation a Code is stored at, one for every column shift of it. */
  private canonical(
    code: string,
    shape: { columns?: number | undefined; rows?: number | undefined },
    repeats?: number,
  ): CodeObject {
    const parsed = this.codeService.parse(code, shape.rows, shape.columns);

    return this.codeService.canonicalRotation(
      { ...parsed, repeats: repeats ?? parsed.repeats },
      this.scoreTileCrossing,
    );
  }

  // 🌎 Public Methods

  /** The Code a row of this Code is stored under, without measuring it. */
  canonicalCode(
    code: string,
    shape: { columns?: number | undefined; rows?: number | undefined },
  ): string {
    return this.codeService.format(this.canonical(code, shape));
  }

  /** The row one Code describes at one shape, every field of it derived from that Code alone. */
  record(
    code: string,
    shape: {
      columns?: number | undefined;
      repeats?: number | undefined;
      rows?: number | undefined;
    } = {},
    isHardcoded = true,
  ): MeanderRecord {
    const canonical = this.canonical(code, shape, shape.repeats);
    const characteristics = this.characteristicsService.compute(canonical);
    const isReducible = this.characteristicsService.isReducible(canonical);

    return {
      characteristics: this.characteristicsService.stored(
        characteristics,
        isReducible,
      ),
      code: this.codeService.format(canonical),
      columns: canonical.columns,
      isHardcoded,
      lattice: canonical.digits,
      repeats: canonical.repeats,
      rows: canonical.rows,
      symmetricalCodes: this.codeService.symmetricalCodes(
        canonical,
        this.scoreTileCrossing,
      ),
    };
  }
}
