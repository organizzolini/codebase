import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Characteristic, MeanderCharacteristic } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeanderCharacteristicsService } from "./meander-characteristics.service";

describe(MeanderCharacteristicsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      MeanderCharacteristicsService,
      {
        providers: [
          { provide: getRepositoryToken(Characteristic), useValue: {} },
          { provide: getRepositoryToken(MeanderCharacteristic), useValue: {} },
        ],
      },
    );

    expect(instance).toBeInstanceOf(MeanderCharacteristicsService);
  });

  it("finds the values every meander holds in two reads, in the order of the ids", async () => {
    expect.hasAssertions();

    const catalogFind = vi.fn().mockResolvedValue([
      { id: 1, isPattern: true, key: "isChain", name: "Chain" },
      { id: 2, isPattern: false, key: "junctionCount", name: "Junctions" },
    ]);
    const bridgeFind = vi.fn().mockResolvedValue([
      { characteristicId: 2, meanderId: "b", value: 3 },
      { characteristicId: 1, meanderId: "a", value: 1 },
      { characteristicId: 2, meanderId: "a", value: 2 },
    ]);
    const { instance } = await buildTestingModule(
      MeanderCharacteristicsService,
      {
        providers: [
          {
            provide: getRepositoryToken(Characteristic),
            useValue: { find: catalogFind },
          },
          {
            provide: getRepositoryToken(MeanderCharacteristic),
            useValue: { find: bridgeFind },
          },
        ],
      },
    );

    const values = await instance.findCharacteristicsFor(["a", "b", "c"]);

    expect(values).toStrictEqual([
      [
        { isPattern: true, key: "isChain", name: "Chain", value: 1 },
        { isPattern: false, key: "junctionCount", name: "Junctions", value: 2 },
      ],
      [{ isPattern: false, key: "junctionCount", name: "Junctions", value: 3 }],
      [],
    ]);
    expect(catalogFind).toHaveBeenCalledTimes(1);
    expect(bridgeFind).toHaveBeenCalledTimes(1);
  });
});
