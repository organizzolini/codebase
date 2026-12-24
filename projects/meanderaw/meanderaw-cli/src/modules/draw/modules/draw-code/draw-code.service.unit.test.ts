import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../../../attributes/attributes.service";
import { AttributeCatalogService } from "../../../attributes/modules/attribute-catalog/attribute-catalog.service";
import { DrawRecordService } from "../draw-record/draw-record.service";
import { DrawWriteService } from "../draw-write/draw-write.service";

import { DrawCodeService } from "./draw-code.service";

import type { Meander, MeanderRecord } from "@codebase/meanderaw-db";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { EntityManager } from "typeorm";

// 🧪 Tests

/**
 * The order of a `--code` drawing's steps and what each is handed. What reaches
 * the database is asserted in `draw.command.integration.test.ts`.
 */
describe(DrawCodeService, () => {
  const manager = createMock<EntityManager>();
  const record = createMock<MeanderRecord>({ code: "01x02y00" });
  const savedMeander = createMock<Meander>({ id: "7" });
  const moduleOptions: TestingModuleOptions = {
    mocks: [
      AttributesService,
      DrawRecordService,
      DrawWriteService,
      MeanderawDatabaseService,
      AttributeCatalogService,
    ],
  };

  let databaseService: MeanderawDatabaseService;
  let drawRecordService: DrawRecordService;
  let drawWriteService: DrawWriteService;
  let service: DrawCodeService;
  let catalogService: AttributeCatalogService;

  beforeAll(async () => {
    const built = await buildTestingModule(DrawCodeService, moduleOptions);

    service = built.instance;
    databaseService = built.mock(MeanderawDatabaseService);
    drawRecordService = built.mock(DrawRecordService);
    drawWriteService = built.mock(DrawWriteService);

    catalogService = built.mock(AttributeCatalogService);
    vi.mocked(catalogService.sync).mockResolvedValue(new Map([["rows", "3"]]));
    vi.mocked(catalogService.toSlugs).mockReturnValue(["rows"]);
    vi.mocked(catalogService.id).mockReturnValue("3");
    vi.mocked(drawRecordService.record).mockReturnValue(record);
    vi.mocked(databaseService.save).mockResolvedValue(savedMeander);
    vi.mocked(databaseService.inWriteTransaction).mockImplementation(
      async (work) => await work(manager),
    );
  });

  beforeEach(() => {
    vi.mocked(databaseService.save).mockClear();
    vi.mocked(manager.findOneBy).mockResolvedValue(null);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawCodeService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(DrawCodeService);
  });

  describe("draw", () => {
    it("records a code named at the command line as hardcoded", async () => {
      await service.draw({ code: "2", columns: 3, rows: 4 });

      expect(drawRecordService.record).toHaveBeenCalledWith(
        "2",
        { columns: 3, repeats: undefined, rows: 4 },
        true,
      );
    });

    it("saves the row and links its attributes on one connection", async () => {
      await expect(service.draw({ code: "01x02y00" })).resolves.toBe(
        savedMeander,
      );

      expect(databaseService.save).toHaveBeenCalledWith(record, manager);
      expect(drawWriteService.relink).toHaveBeenCalledWith(manager, {
        attributeIds: ["3"],
        meanderId: "7",
      });
      expect(drawWriteService.dropUnusedValues).toHaveBeenCalledWith(manager);
    });

    it("keeps the row a Code is already stored in", async () => {
      const held = createMock<Meander>({ id: "2" });
      vi.mocked(manager.findOneBy).mockResolvedValue(held);

      await expect(service.draw({ code: "01x02y00" })).resolves.toBe(held);

      expect(databaseService.save).not.toHaveBeenCalled();
    });
  });
});
