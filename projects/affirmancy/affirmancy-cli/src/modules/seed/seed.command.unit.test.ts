import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SeedCommand } from "./seed.command";
import { SEED_STEPS } from "./seed.constants";

import type { SeedingService } from "@codebase/affirmancy-db";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";
import type { EntityManager } from "typeorm";

/** The command, its logger mock and what the stubs recorded. */
type Built = BuiltTestingModule<SeedCommand> & {
  readonly dataSource: BuiltDataSource;
  readonly recording: Recording;
};

/** A data source whose transaction commits or rolls back, and its provider. */
interface BuiltDataSource {
  readonly entityManager: EntityManager;
  readonly provider: Provider;
}

/** The seeding calls and the transaction's outcome, in the order they happened. */
interface Recording {
  readonly events: string[];
  readonly seeded: Map<string, EntityManager>;
}

async function build(
  failing?: string,
  rowCounts: number[] = [],
): Promise<Built> {
  const recording: Recording = { events: [], seeded: new Map() };
  const dataSource = buildDataSource(recording, rowCounts);
  const built = await buildTestingModule(SeedCommand, {
    providers: [
      dataSource.provider,
      ...buildSeedingProviders(recording, failing),
    ],
  });

  return { ...built, dataSource, recording };
}

function buildDataSource(
  recording: Recording,
  rowCounts: number[],
): BuiltDataSource {
  const count = vi.fn<() => Promise<number>>().mockResolvedValue(0);

  for (const rowCount of rowCounts) count.mockResolvedValueOnce(rowCount);

  const entityManager = {
    dataSource: { entityMetadatas: [{ target: "table" }] },
    getRepository: () => ({ count }),
  } as unknown as EntityManager;

  return {
    entityManager,
    provider: {
      provide: DataSource,
      useValue: {
        transaction: async (
          callback: (manager: EntityManager) => Promise<void>,
        ): Promise<void> => {
          recording.events.push("begin");

          try {
            await callback(entityManager);
          } catch (error) {
            recording.events.push("rollback");
            throw error;
          }

          recording.events.push("commit");
        },
      },
    },
  };
}

/** One stub per seeding service; `failing` names the step whose service throws. */
function buildSeedingProviders(
  recording: Recording,
  failing?: string,
): Provider[] {
  return SEED_STEPS.map((step) => ({
    provide: step.service,
    useValue: {
      seed: vi.fn<SeedingService["seed"]>(async (manager) => {
        recording.events.push(step.name);
        recording.seeded.set(step.name, manager);

        return step.name === failing
          ? Promise.reject(new Error(`${step.name} broke`))
          : Promise.resolve();
      }),
    },
  }));
}

describe(SeedCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SeedCommand, {
      providers: [
        buildDataSource({ events: [], seeded: new Map() }, []).provider,
      ],
    });

    expect(instance).toBeInstanceOf(SeedCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(SeedCommand, {
      providers: [
        buildDataSource({ events: [], seeded: new Map() }, []).provider,
      ],
    });
  });

  describe("run", () => {
    it("seeds every module in dependency order inside one committed transaction", async () => {
      expect.hasAssertions();

      const { instance, recording } = await build();

      await instance.run();

      expect(recording.events).toStrictEqual([
        "begin",
        "elements, colors and materials",
        "astrology",
        "Kabbalah, chakras and runes",
        "tarot and Lenormand cards",
        "body regions",
        "hand regions",
        "Christianity",
        "pitches and the Guidonian hand",
        "grammar",
        "commit",
      ]);
    });

    it("hands every service the transaction's entity manager", async () => {
      expect.hasAssertions();

      const { dataSource, instance, recording } = await build();

      await instance.run();

      expect([...recording.seeded.values()]).toStrictEqual(
        SEED_STEPS.map(() => dataSource.entityManager),
      );
    });

    it("logs each module's start and the rows it added, then the total", async () => {
      expect.hasAssertions();

      // One count before the first step, then one after each step.
      const { instance, logger } = await build(
        undefined,
        [0, 0, 15, 15, 30, 30, 30, 45, 45, 50],
      );

      await instance.run();

      expect(logger.info.mock.calls).toStrictEqual([
        ["🌱 Seeding elements, colors and materials"],
        [
          "✅ Seeded elements, colors and materials",
          undefined,
          { count: 0, total: 0 },
        ],
        ["🌱 Seeding astrology"],
        ["✅ Seeded astrology", undefined, { count: 15, total: 15 }],
        ["🌱 Seeding Kabbalah, chakras and runes"],
        [
          "✅ Seeded Kabbalah, chakras and runes",
          undefined,
          { count: 0, total: 15 },
        ],
        ["🌱 Seeding tarot and Lenormand cards"],
        [
          "✅ Seeded tarot and Lenormand cards",
          undefined,
          { count: 15, total: 30 },
        ],
        ["🌱 Seeding body regions"],
        ["✅ Seeded body regions", undefined, { count: 0, total: 30 }],
        ["🌱 Seeding hand regions"],
        ["✅ Seeded hand regions", undefined, { count: 0, total: 30 }],
        ["🌱 Seeding Christianity"],
        ["✅ Seeded Christianity", undefined, { count: 15, total: 45 }],
        ["🌱 Seeding pitches and the Guidonian hand"],
        [
          "✅ Seeded pitches and the Guidonian hand",
          undefined,
          { count: 0, total: 45 },
        ],
        ["🌱 Seeding grammar"],
        ["✅ Seeded grammar", undefined, { count: 5, total: 50 }],
        ["🌳 Seeded every module", undefined, { count: 50, total: 50 }],
      ]);
    });

    it("rolls back, names the failing module and seeds nothing after it", async () => {
      expect.hasAssertions();

      const { instance, logger, recording } = await build("astrology");

      await expect(instance.run()).rejects.toThrow("astrology broke");

      expect(recording.events).toStrictEqual([
        "begin",
        "elements, colors and materials",
        "astrology",
        "rollback",
      ]);
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "💥 Seeding astrology failed",
      );
      expect(logger.info).not.toHaveBeenCalledWith(
        "🌳 Seeded every module",
        expect.anything(),
        expect.anything(),
      );
    });
  });
});
