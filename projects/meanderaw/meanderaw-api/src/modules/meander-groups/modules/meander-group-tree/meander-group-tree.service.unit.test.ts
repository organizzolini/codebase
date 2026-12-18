import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { Characteristic } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeanderGroupTreeService } from "./meander-group-tree.service";

describe(MeanderGroupTreeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeanderGroupTreeService, {
      providers: [
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeanderGroupTreeService);
  });

  it("resolves shape and characteristic levels and refuses unknown fields", async () => {
    expect.hasAssertions();

    const findBy = vi.fn<() => Promise<unknown[]>>().mockResolvedValue([
      { id: 3, key: "isChain", valueType: "boolean" },
      { id: 7, key: "junctionCount", valueType: "number" },
    ]);
    const { instance } = await buildTestingModule(MeanderGroupTreeService, {
      providers: [
        { provide: getRepositoryToken(Characteristic), useValue: { findBy } },
      ],
    });

    await expect(
      instance.resolveLevels(["rowsColumns", "isChain", "junctionCount"]),
    ).resolves.toStrictEqual([
      { field: "rowsColumns", kind: "shape" },
      { field: "isChain", id: 3, isBoolean: true, kind: "characteristic" },
      {
        field: "junctionCount",
        id: 7,
        isBoolean: false,
        kind: "characteristic",
      },
    ]);

    findBy.mockResolvedValueOnce([]);

    await expect(instance.resolveLevels(["missingKey"])).rejects.toThrow(
      /Cannot group by "missingKey"/u,
    );
  });

  it("nests key paths, sums parent counts, and orders keys naturally", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeanderGroupTreeService, {
      providers: [
        { provide: getRepositoryToken(Characteristic), useValue: {} },
      ],
    });

    expect(
      instance.nest(
        [
          { count: 2, keys: ["10", "1"] },
          { count: 4, keys: ["2", "3"] },
          { count: 1, keys: ["2", "1"] },
        ],
        ["rows", "columns"],
      ),
    ).toStrictEqual([
      {
        count: 5,
        field: "rows",
        groups: [
          { count: 1, field: "columns", groups: [], value: "1" },
          { count: 4, field: "columns", groups: [], value: "3" },
        ],
        value: "2",
      },
      {
        count: 2,
        field: "rows",
        groups: [{ count: 2, field: "columns", groups: [], value: "1" }],
        value: "10",
      },
    ]);
  });
});
