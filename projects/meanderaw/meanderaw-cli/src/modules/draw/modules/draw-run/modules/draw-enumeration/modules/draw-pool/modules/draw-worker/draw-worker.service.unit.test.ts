import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { CodeService, SymmetryService } from "@codebase/meanderaw-core";
import { buildTile } from "@codebase/meanderaw-core/testing/tiles";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TileEnumerationService } from "../../../../../../../../../enumeration/tile-enumeration.service";
import { DrawRecordService } from "../../../../../../../draw-record/draw-record.service";

import { DrawWorkerService } from "./draw-worker.service";

import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the class under test is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  mocks: [
    CodeService,
    DrawRecordService,
    SymmetryService,
    TileEnumerationService,
  ],
};

describe(DrawWorkerService, () => {
  let service: DrawWorkerService;
  let codeService: CodeService;
  let drawRecordService: DrawRecordService;
  let symmetryService: SymmetryService;
  let tileEnumerationService: TileEnumerationService;

  const shape = { columns: 1, rows: 3 };
  const tile = buildTile(["s", ".", "."]);
  const representative = buildTile([".", "s", "."]);
  const record = createMock<MeanderRecord>({ code: "01x03y048" });

  beforeAll(async () => {
    const built = await buildTestingModule(DrawWorkerService, MODULE_OPTIONS);

    service = built.instance;
    codeService = built.mock(CodeService);
    drawRecordService = built.mock(DrawRecordService);
    symmetryService = built.mock(SymmetryService);
    tileEnumerationService = built.mock(TileEnumerationService);
  });

  beforeEach(() => {
    vi.mocked(tileEnumerationService.tile).mockReturnValue(tile);
    vi.mocked(symmetryService.canonicalTile).mockReturnValue(representative);
    vi.mocked(codeService.spell).mockReturnValue("01x03y048");
    vi.mocked(drawRecordService.record).mockReturnValue(record);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawWorkerService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DrawWorkerService);
  });

  describe("codes", () => {
    it("spells each mask's class representative at its canonical rotation", () => {
      vi.mocked(drawRecordService.canonicalCode).mockReturnValue("01x03y084");

      expect(service.codes(shape, [2, 4])).toStrictEqual([
        "01x03y084",
        "01x03y084",
      ]);
      expect(tileEnumerationService.tile).toHaveBeenCalledWith(shape, 2);
      expect(symmetryService.canonicalTile).toHaveBeenCalledWith(tile);
      expect(codeService.spell).toHaveBeenCalledWith(representative);
      expect(drawRecordService.canonicalCode).toHaveBeenCalledWith(
        "01x03y048",
        shape,
      );
    });
  });

  describe("records", () => {
    it("records one row per item, in item order, hardcoded or not as it says", () => {
      expect(
        service.records(shape, [
          { code: "a", isHardcoded: true },
          { code: "b", isHardcoded: false },
        ]),
      ).toStrictEqual([record, record]);
      expect(vi.mocked(drawRecordService.record).mock.calls).toStrictEqual([
        ["a", shape, true],
        ["b", shape, false],
      ]);
    });
  });
});
