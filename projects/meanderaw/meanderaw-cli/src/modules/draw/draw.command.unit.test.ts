import { createMock } from "@golevelup/ts-vitest";
import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vi,
} from "vitest";

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicsService } from "../characteristics/characteristics.service";

import { DrawCommand } from "./draw.command";
import { DrawCodeService } from "./modules/draw-code/draw-code.service";
import { DrawRunService } from "./modules/draw-run/draw-run.service";

import type { CharacteristicRecord, Meander } from "@codebase/meanderaw-db";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/**
 * Covers what `DrawCommand` decides rather than what it produces: which of its
 * modes an option set selects — a draw run through `DrawRunService` by default,
 * and one drawing through `DrawCodeService` when `--code` names it — and how
 * each flag is parsed.
 *
 * Everything else is asserted against a real database instead:
 * `modules/draw-run/draw-run.service.integration.test.ts` for the draw run and
 * `draw.command.integration.test.ts` for the `--code` path.
 */
describe(DrawCommand, () => {
  let catalog: readonly CharacteristicRecord[];
  let command: DrawCommand;
  let draw: Mock<() => Promise<Meander>>;
  let runDraw: Mock<() => Promise<void>>;
  let syncCharacteristics: Mock<
    (entries: readonly CharacteristicRecord[]) => Promise<void>
  >;

  /** `DrawCommand` collaborators, answering with the mocks above. */
  const moduleOptions = (): TestingModuleOptions => ({
    providers: [
      {
        provide: DrawCodeService,
        useValue: createMock<DrawCodeService>({ draw }),
      },
      {
        provide: DrawRunService,
        useValue: createMock<DrawRunService>({ run: runDraw }),
      },
      {
        provide: CharacteristicsService,
        useValue: createMock<CharacteristicsService>({
          catalog: () => catalog,
        }),
      },
      {
        provide: MeanderawDatabaseService,
        useValue: createMock<MeanderawDatabaseService>({
          syncCharacteristics,
        }),
      },
    ],
  });

  beforeAll(async () => {
    draw = vi
      .fn<() => Promise<Meander>>()
      .mockResolvedValue(
        createMock<Meander>({ id: "01a107d6-cff8-7238-8684-a2a863bc6928" }),
      );
    runDraw = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    syncCharacteristics = vi
      .fn<(entries: readonly CharacteristicRecord[]) => Promise<void>>()
      .mockResolvedValue(undefined);
    catalog = [
      {
        category: "path",
        description: "Counts forks.",
        documentationUrl: null,
        formula: null,
        isPattern: false,
        key: "forkCount",
        name: "Fork Count",
        valueType: "number",
      },
    ];

    const built = await buildTestingModule(DrawCommand, moduleOptions());

    command = built.instance;
  });

  beforeEach(() => {
    draw.mockClear();
    runDraw.mockClear();
    syncCharacteristics.mockClear();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DrawCommand, moduleOptions());

    expect(instance).toBeInstanceOf(DrawCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DrawCommand, moduleOptions());
  });

  it("registers the evaluators' catalog before drawing a run or a single Code, so every value written has a row to point at", async () => {
    await command.run([], {});
    await command.run([], { code: "3c9a", columns: 2, rows: 3 });

    expect(syncCharacteristics).toHaveBeenCalledTimes(2);
    expect(syncCharacteristics).toHaveBeenCalledWith(catalog);

    const [synced] = syncCharacteristics.mock.invocationCallOrder;
    const [ran] = runDraw.mock.invocationCallOrder;

    expect(synced ?? Infinity).toBeLessThan(ran ?? 0);
  });

  it("runs the full draw run when no Code is named, with no flag at all", async () => {
    await command.run([], {});

    expect(runDraw).toHaveBeenCalledTimes(1);
    expect(draw).not.toHaveBeenCalled();
  });

  it("draws the one meander a Code names, without running a full draw run", async () => {
    await command.run([], { code: "3c9a", columns: 2, rows: 3 });

    expect(draw).toHaveBeenCalledWith({ code: "3c9a", columns: 2, rows: 3 });
    expect(runDraw).not.toHaveBeenCalled();
  });

  it("draws a self-contained formatted Code without requiring --rows and --columns", async () => {
    await command.run([], { code: "02x03y3c9a" });

    expect(draw).toHaveBeenCalledWith({
      code: "02x03y3c9a",
      columns: undefined,
      rows: undefined,
    });
    expect(runDraw).not.toHaveBeenCalled();
  });

  it("refuses a Code given without both --rows and --columns", async () => {
    await expect(command.run([], { code: "0", rows: 2 })).rejects.toThrow(
      /needs both --rows and --columns/,
    );
    await expect(command.run([], { code: "0", columns: 1 })).rejects.toThrow(
      /needs both --rows and --columns/,
    );
    expect(draw).not.toHaveBeenCalled();
  });

  it("parses each option the command still takes", () => {
    expect(command.parseCode("3c9a")).toBe("3c9a");
    expect(command.parseColumns("2")).toBe(2);
    expect(command.parseRows("3")).toBe(3);
  });
});
