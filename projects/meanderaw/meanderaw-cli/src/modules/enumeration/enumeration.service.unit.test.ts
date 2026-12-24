import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import {
  CodeService,
  SymmetryService,
  TileService,
} from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { environmentSchema } from "../../meanderaw-cli.constants";

import { EnumerationService } from "./enumeration.service";
import { TileEnumerationService } from "./tile-enumeration.service";

import type { Environment } from "./enumeration.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** How many cycles a permutation splits its positions into. */
function countCycles(permutation: readonly number[]): number {
  const seen = new Set<number>();
  let cycles = 0;

  for (let start = 0; start < permutation.length; start += 1) {
    if (seen.has(start)) continue;

    cycles += 1;

    for (let at = start; !seen.has(at); at = permutation[at] ?? at) {
      seen.add(at);
    }
  }

  return cycles;
}

/** Builds a fresh {@link EnumerationService} against a configured environment, defaulting to today's unconfigured values. */
async function createService(
  overrides: Partial<Environment> = {},
): Promise<EnumerationService> {
  const environment = environmentSchema.parse(overrides);
  const { instance } = await buildTestingModule(
    EnumerationService,
    moduleOptions((key) => environment[key]),
  );

  return instance;
}

/** What the service is built with: its collaborators, and a configuration that answers `get` as `read` does. */
function moduleOptions(
  read: (key: keyof Environment) => unknown,
): TestingModuleOptions {
  return {
    providers: [
      CodeService,
      SymmetryService,
      TileEnumerationService,
      TileService,
      { provide: ConfigService, useValue: { get: read } },
    ],
  };
}

// 🧪 Tests

describe(EnumerationService, () => {
  let service: EnumerationService;

  beforeAll(async () => {
    const environment = environmentSchema.parse({});
    const built = await buildTestingModule(
      EnumerationService,
      moduleOptions((key) => environment[key]),
    );

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const environment = environmentSchema.parse({});
    const { instance } = await buildTestingModule(
      EnumerationService,
      moduleOptions((key) => environment[key]),
    );

    expect(instance).toBeInstanceOf(EnumerationService);
  });

  describe("shapes", () => {
    // 🎯 The whole draw run, as the two numbers that decide it: the edge budget
    // and the shallowest repeat worth walking. Eleven of these twenty-five
    // shapes are the `mosaic` corpus's own; the rest are what the budget admits.
    // Single-column shapes stop at eight rows.
    it("draws every shape the edge budget admits, from the shallowest repeat upward", () => {
      expect(
        service.shapes().map(({ columns, rows }) => `${rows}r${columns}c`),
      ).toStrictEqual([
        "2r1c",
        "2r2c",
        "2r3c",
        "2r4c",
        "2r5c",
        "2r6c",
        "2r7c",
        "2r8c",
        "3r1c",
        "3r2c",
        "3r3c",
        "3r4c",
        "4r1c",
        "4r2c",
        "4r3c",
        "5r1c",
        "5r2c",
        "6r1c",
        "6r2c",
        "7r1c",
        "8r1c",
      ]);
    });

    it("holds 1,484,759 meanders at 24 edges, counted by symmetry rather than walked", async () => {
      const { instance: symmetry } = await buildTestingModule(SymmetryService, {
        providers: [TileService],
      });
      const total = service.shapes().reduce((sum, shape) => {
        const group = symmetry.edgePermutations(shape);
        // Burnside: a permutation fixes 2 ** (its cycle count) assignments.
        const fixed = group.reduce(
          (count, permutation) => count + 2 ** countCycles(permutation),
          0,
        );

        return sum + fixed / group.length;
      }, 0);

      expect(total).toBe(1_484_759);
    });

    it("admits every shape it draws, so no shape is refused for want of budget once the draw run has begun", () => {
      expect(service.shapes().every((shape) => service.isAdmitted(shape))).toBe(
        true,
      );
    });
  });

  describe("bounded by configured rows and columns", () => {
    it("stops the draw run at the configured maximum rows, layered on top of the edge budget", async () => {
      const bounded = await createService({ DRAW_MAXIMUM_ROWS: 3 });

      expect(
        bounded.shapes().map(({ columns, rows }) => `${rows}r${columns}c`),
      ).toStrictEqual([
        "2r1c",
        "2r2c",
        "2r3c",
        "2r4c",
        "2r5c",
        "2r6c",
        "2r7c",
        "2r8c",
        "3r1c",
        "3r2c",
        "3r3c",
        "3r4c",
      ]);
    });

    it("narrows the widest column span at each row to the configured maximum columns", async () => {
      const bounded = await createService({ DRAW_MAXIMUM_COLUMNS: 2 });

      expect(
        bounded.shapes().map(({ columns, rows }) => `${rows}r${columns}c`),
      ).toStrictEqual([
        "2r1c",
        "2r2c",
        "3r1c",
        "3r2c",
        "4r1c",
        "4r2c",
        "5r1c",
        "5r2c",
        "6r1c",
        "6r2c",
        "7r1c",
        "8r1c",
      ]);
    });

    it("leaves the draw run exactly as it is today when both bounds are left unconfigured", async () => {
      const unconfigured = await createService();

      expect(unconfigured.shapes()).toStrictEqual(service.shapes());
    });

    // 🎯 The schema always supplies a default, so `ConfigService.get` never
    // actually returns `undefined` for these keys in a running application —
    // this exercises the `??` fallback in isolation, as defensive coding
    // against `ConfigService`'s own loosely-typed `get` signature.
    it("falls back to unbounded rows and columns when the environment leaves them unset", async () => {
      const { instance: unset } = await buildTestingModule(
        EnumerationService,
        moduleOptions(() => undefined),
      );

      expect(unset.shapes()).toStrictEqual(service.shapes());
    });
  });

  describe("enumerate", () => {
    // 🎯 The counts the `mosaic` half of the corpus is committed at, which
    // this enumeration reproduces exactly — the same walk over the same
    // space, folded by the same symmetry group, now run across the whole
    // lattice rather than for one generator.
    it.each([
      { columns: 1, count: 6, rows: 2 },
      { columns: 2, count: 21, rows: 2 },
      { columns: 3, count: 74, rows: 2 },
      { columns: 1, count: 20, rows: 3 },
      { columns: 1, count: 72, rows: 4 },
      { columns: 1, count: 272, rows: 5 },
    ])(
      "finds $count distinct meanders at $rows rows and $columns columns",
      ({ columns, count, rows }) => {
        expect(service.enumerate({ columns, rows })).toHaveLength(count);
      },
    );

    // 🎯 The whole space at its smallest shape: two dots, a vertical bar, a
    // wrapped rule, a bar beside a rule, and two rules (the `lines` region),
    // and every edge there is (`mesh`). Canonical edge-key order keeps the
    // draw run stable across runs.
    it("spells each one by its Code, at the shape it was enumerated at", () => {
      expect(service.enumerate({ columns: 1, rows: 2 })).toStrictEqual([
        { code: "01x02y00", columns: 1, rows: 2 },
        { code: "01x02y48", columns: 1, rows: 2 },
        { code: "01x02y03", columns: 1, rows: 2 },
        { code: "01x02y4b", columns: 1, rows: 2 },
        { code: "01x02y33", columns: 1, rows: 2 },
        { code: "01x02y7b", columns: 1, rows: 2 },
      ]);
    });

    it("produces no two meanders sharing a Code, since a Code is a meander's whole identity", () => {
      const codes = service
        .enumerate({ columns: 2, rows: 3 })
        .map(({ code }) => code);

      expect(new Set(codes).size).toBe(codes.length);
    });

    it("refuses a shape the budget does not admit, rather than walking it slowly", () => {
      expect(() => service.enumerate({ columns: 3, rows: 5 })).toThrow(
        /past the budget/u,
      );
    });
  });

  describe("the edge budget", () => {
    it.each(["3", "24"])("accepts DRAW_EDGE_BUDGET %s", (budget) => {
      expect(
        environmentSchema.parse({ DRAW_EDGE_BUDGET: budget }).DRAW_EDGE_BUDGET,
      ).toBe(Number(budget));
    });

    it.each(["2", "25"])("refuses DRAW_EDGE_BUDGET %s", (budget) => {
      expect(() =>
        environmentSchema.parse({ DRAW_EDGE_BUDGET: budget }),
      ).toThrow("DRAW_EDGE_BUDGET");
    });

    it("draws its first shape at 3 edges, and none below", async () => {
      // Below the schema, which refuses 2.
      const shapesAt = async (budget: number): Promise<unknown> => {
        const { instance } = await buildTestingModule(
          EnumerationService,
          moduleOptions((key) =>
            key === "DRAW_EDGE_BUDGET" ? budget : undefined,
          ),
        );

        return instance.shapes();
      };

      await expect(shapesAt(2)).resolves.toStrictEqual([]);
      await expect(shapesAt(3)).resolves.toStrictEqual([
        { columns: 1, rows: 2 },
      ]);
    });
  });
});
