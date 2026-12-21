import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeanderCharacteristicsLoader } from "./meander-characteristics.loader";
import { MeanderCharacteristicsService } from "./meander-characteristics.service";

describe(MeanderCharacteristicsLoader, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      MeanderCharacteristicsLoader,
      { mocks: [MeanderCharacteristicsService] },
    );

    expect(instance).toBeInstanceOf(MeanderCharacteristicsLoader);
  });

  it("batches the loads of one tick into one read, answering in request order", async () => {
    expect.hasAssertions();

    const findCharacteristicsFor = vi
      .fn<MeanderCharacteristicsService["findCharacteristicsFor"]>()
      .mockResolvedValue([
        [{ isPattern: true, key: "isChain", name: "Chain", value: 1 }],
        [],
      ]);
    const loader = new MeanderCharacteristicsLoader({
      findCharacteristicsFor,
    } as unknown as MeanderCharacteristicsService);

    const values = await Promise.all([
      loader.byMeanderId.load("a"),
      loader.byMeanderId.load("b"),
    ]);

    expect(values).toStrictEqual([
      [{ isPattern: true, key: "isChain", name: "Chain", value: 1 }],
      [],
    ]);
    expect(findCharacteristicsFor).toHaveBeenCalledTimes(1);
    expect(findCharacteristicsFor).toHaveBeenCalledWith(["a", "b"]);
  });
});
