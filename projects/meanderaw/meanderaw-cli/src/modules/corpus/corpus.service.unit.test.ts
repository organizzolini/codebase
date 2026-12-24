import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DrawRecordService } from "../draw/modules/draw-record/draw-record.service";
import { TileEnumerationService } from "../enumeration/tile-enumeration.service";

import { CorpusService } from "./corpus.service";

import type { CorpusEntry } from "./corpus.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

// 🧪 Tests

/** What the class under test is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  mocks: [DrawRecordService, TileEnumerationService],
};

describe(CorpusService, () => {
  let service: CorpusService;
  let drawRecordService: DrawRecordService;
  let tileEnumerationService: TileEnumerationService;

  beforeAll(async () => {
    const built = await buildTestingModule(CorpusService, MODULE_OPTIONS);

    service = built.instance;
    drawRecordService = built.mock(DrawRecordService);
    tileEnumerationService = built.mock(TileEnumerationService);
  });

  beforeEach(() => {
    vi.mocked(drawRecordService.canonicalCode).mockReturnValue("01x04y4r02");
    vi.mocked(tileEnumerationService.edges).mockReturnValue(17);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CorpusService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(CorpusService);
  });

  describe("preserved", () => {
    const entry: CorpusEntry = { code: "2", columns: 1, rows: 4 };

    it("names each entry by the Code of its canonical rotation at its own shape", () => {
      expect(service.preserved([entry])).toStrictEqual([
        { code: "01x04y4r02", columns: 1, rows: 4 },
      ]);
      expect(drawRecordService.canonicalCode).toHaveBeenCalledWith("2", entry);
    });

    it("skips an entry within the sixteen edges the corpus was extracted against", () => {
      vi.mocked(tileEnumerationService.edges).mockReturnValue(16);

      expect(service.preserved([entry])).toStrictEqual([]);
    });

    it("keeps an entry past sixteen edges even where a raised budget now enumerates it, and one shallower than the row floor", () => {
      vi.mocked(tileEnumerationService.edges).mockReturnValue(21);

      expect(service.preserved([entry])).toHaveLength(1);

      vi.mocked(tileEnumerationService.edges).mockReturnValue(16);

      expect(service.preserved([{ ...entry, rows: 1 }])).toHaveLength(1);
    });
  });
});
