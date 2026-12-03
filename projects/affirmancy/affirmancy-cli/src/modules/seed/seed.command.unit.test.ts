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

/** The two log lines one seeding step writes: its start, then the rows it added. */
function seededLogs(
  name: string,
  count: number,
  total: number,
): [string, ...unknown[]][] {
  return [
    [`🌱 Seeding ${name}`],
    [`✅ Seeded ${name}`, undefined, { count, total }],
  ];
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
        "Kabbalah worlds",
        "elements, colors and materials",
        "astrology",
        "Solfeggio tones",
        "chakras",
        "Sefirot and Hebrew letters",
        "runes",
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
        [0, 0, 0, 15, 15, 15, 15, 15, 30, 30, 30, 45, 45, 50],
      );

      await instance.run();

      expect(logger.info.mock.calls).toStrictEqual([
        ...seededLogs("Kabbalah worlds", 0, 0),
        ...seededLogs("elements, colors and materials", 0, 0),
        ...seededLogs("astrology", 15, 15),
        ...seededLogs("Solfeggio tones", 0, 15),
        ...seededLogs("chakras", 0, 15),
        ...seededLogs("Sefirot and Hebrew letters", 0, 15),
        ...seededLogs("runes", 0, 15),
        ...seededLogs("tarot and Lenormand cards", 15, 30),
        ...seededLogs("body regions", 0, 30),
        ...seededLogs("hand regions", 0, 30),
        ...seededLogs("Christianity", 15, 45),
        ...seededLogs("pitches and the Guidonian hand", 0, 45),
        ...seededLogs("grammar", 5, 50),
        ["🌳 Seeded every module", undefined, { count: 50, total: 50 }],
      ]);
    });

    it("rolls back, names the failing module and seeds nothing after it", async () => {
      expect.hasAssertions();

      const { instance, logger, recording } = await build("astrology");

      await expect(instance.run()).rejects.toThrow("astrology broke");

      expect(recording.events).toStrictEqual([
        "begin",
        "Kabbalah worlds",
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
