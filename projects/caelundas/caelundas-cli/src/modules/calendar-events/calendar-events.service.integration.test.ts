import moment from "moment-timezone";
import { In, Like } from "typeorm";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  Attribute,
  CaelundasDatabaseService,
  CalendarEvent,
} from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { attributeRepository } from "../../../testing/support/attribute-repository";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startCaelundasDatabase,
} from "../../../testing/support/database";
import { findStoredEvents } from "../../../testing/support/stored-events/stored-events.utilities";
import { EphemerisConstantsService } from "../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { CALENDAR_EVENT_BATCH_SIZE } from "./calendar-events.constants";
import { CalendarEventsModule } from "./calendar-events.module";
import { CalendarEventsService } from "./calendar-events.service";
import { AttributePathsService } from "./modules/attribute-paths/attribute-paths.service";
import { AttributeMapService } from "./modules/attribute-paths/modules/attribute-map/attribute-map.service";
import { AttributesService } from "./modules/attributes/attributes.service";
import { AttributeMetadataService } from "./modules/attributes/modules/attribute-metadata/attribute-metadata.service";

import type { DetectedCalendarEvent } from "./calendar-events.types";
import type { AttributePath } from "./modules/attributes/attributes.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Repository } from "typeorm";

const philadelphia = {
  latitude: 39.949_309,
  longitude: -75.171_69,
  timezone: "America/New_York",
};

const sydney = {
  latitude: -33.8688,
  longitude: 151.2093,
  timezone: "Australia/Sydney",
};

function event(
  summary: string,
  start: string,
  end = start,
): DetectedCalendarEvent {
  return {
    description: `${summary} description`,
    end: moment.utc(end),
    start: moment.utc(start),
    summary,
    tags: ["Moon"],
  };
}

function tagged(
  summary: string,
  start: string,
  eventTags: string[],
): DetectedCalendarEvent {
  return { ...event(summary, start), tags: eventTags };
}

/** Two minutes: one upsert of over a batch of events took 23 s on a loaded CI run (temporary). */
const BULK_UPSERT_TIMEOUT_MILLISECONDS = 120_000;

/** Every upsert refreshes the attribute trees, over twenty seconds on a loaded CI run. */
const UPSERT_TIMEOUT_MILLISECONDS = 60_000;

describe(
  "calendar events service integration",
  { timeout: UPSERT_TIMEOUT_MILLISECONDS },
  () => {
    let attributePathsService: AttributePathsService;

    let database: DatabaseTestingModule;
    let service: CalendarEventsService;
    let repository: Repository<CalendarEvent>;
    let attributes: Repository<Attribute>;

    beforeAll(async () => {
      ({ instance: attributePathsService } = await buildTestingModule(
        AttributePathsService,
        {
          providers: [EphemerisConstantsService, AttributeMapService],
        },
      ));

      database = await startCaelundasDatabase([
        LoggerModule,
        CalendarEventsModule,
      ]);
      service = database.module.get(CalendarEventsService);
      repository = database.repository(CalendarEvent);
      attributes = database.repository(Attribute);
    }, DATABASE_TIMEOUT_MILLISECONDS);

    afterEach(() => {
      vi.restoreAllMocks();
    });

    afterAll(async () => {
      await database.close();
    });

    it("stores events with the location they were computed for", async () => {
      expect.hasAssertions();

      await service.upsert(
        [event("Stored", "2026-01-10T00:00:00Z")],
        philadelphia,
      );
      const [row] = await repository.findBy({ name: "Stored" });

      expect(row?.latitude).toBe("39.949309");
      expect(row?.longitude).toBe("-75.171690");
    });

    it("fills the generated local day and hour in the observer's zone on insert and upsert", async () => {
      expect.hasAssertions();

      const written = event(
        "Generated",
        "2026-01-10T03:30:00Z",
        "2026-01-10T05:00:00Z",
      );
      const read = async (): Promise<
        {
          end_local_day: string;
          start_local_day: string;
          start_local_hour: number;
        }[]
      > =>
        repository.manager.query(
          `select start_local_day::text, end_local_day::text, start_local_hour
         from calendar_events where name = 'Generated'`,
        );

      await service.upsert([written], philadelphia);
      await service.upsert(
        [{ ...written, description: "changed" }],
        philadelphia,
      );

      await expect(read()).resolves.toStrictEqual([
        {
          end_local_day: "2026-01-10",
          start_local_day: "2026-01-09",
          start_local_hour: 22,
        },
      ]);
    });

    it("refreshes the attribute trees the API reads after every upsert", async () => {
      expect.hasAssertions();

      await service.upsert(
        [tagged("Read model", "2026-01-13T00:00:00Z", ["Mars"])],
        philadelphia,
      );
      const ancestors = await repository.manager.query<{ name: string }[]>(
        `select distinct a.name
        from calendar_event_attributes l
        inner join calendar_events e on e.id = l.calendar_event_id
        inner join attribute_trees tt on tt.descendant_id = l.attribute_id
        inner join attributes a on a.id = tt.ancestor_id
        where e.name = 'Read model'`,
      );

      expect(ancestors.map(({ name }) => name)).toContain("Planet");
    });

    // Two tests read one upsert of more events than a batch holds, which takes
    // 23 s on a loaded CI run, so it is made once, by the first test to ask.
    const BULK_COUNT = CALENDAR_EVENT_BATCH_SIZE + 10;
    let bulkUpsert:
      | Promise<{ refreshes: number; stored: number[] }>
      | undefined;
    const upsertBulk = async (): Promise<{
      refreshes: number;
      stored: number[];
    }> => {
      bulkUpsert ??= (async () => {
        const databaseService = database.module.get(CaelundasDatabaseService);
        const rebuild = databaseService.refreshViews.bind(databaseService);
        const refresh = vi.spyOn(databaseService, "refreshViews");
        const stored: number[] = [];
        refresh.mockImplementationOnce(async (manager) => {
          stored.push(
            await manager.getRepository(CalendarEvent).countBy({
              name: In(["Bulk 0", `Bulk ${String(BULK_COUNT - 1)}`]),
            }),
          );
          await rebuild(manager);
        });
        const start = moment.utc("2030-01-01T00:00:00Z");
        await service.upsert(
          Array.from({ length: BULK_COUNT }, (_value, index) =>
            event(
              `Bulk ${String(index)}`,
              start.clone().add(index, "minutes").toISOString(),
            ),
          ),
          philadelphia,
        );

        return { refreshes: refresh.mock.calls.length, stored };
      })();

      return bulkUpsert;
    };

    it("skips the attribute trees refresh when told to, and refreshes on request", async () => {
      const databaseService = database.module.get(CaelundasDatabaseService);
      const refresh = vi.spyOn(databaseService, "refreshViews");
      refresh.mockClear();

      await service.upsert(
        [event("No Refresh", "2031-01-01T00:00:00Z")],
        philadelphia,
        {
          refreshAttributeTrees: false,
        },
      );

      expect(refresh).not.toHaveBeenCalled();

      await service.refreshAttributeTrees();

      expect(refresh).toHaveBeenCalledExactlyOnceWith(expect.anything());
    });

    it(
      "refreshes the attribute trees once per upsert, after the last batch is written",
      async () => {
        expect.hasAssertions();

        const { refreshes, stored } = await upsertBulk();

        expect(refreshes).toBe(1);
        expect(stored).toStrictEqual([2]);
      },
      BULK_UPSERT_TIMEOUT_MILLISECONDS,
    );

    it("keeps the committed events and their attributes when the attribute trees refresh fails", async () => {
      expect.hasAssertions();

      vi.spyOn(
        database.module.get(CaelundasDatabaseService),
        "refreshViews",
      ).mockRejectedValueOnce(new Error("refresh failed"));

      await expect(
        service.upsert(
          [tagged("Rolled back", "2026-01-20T00:00:00Z", ["Sun Focal"])],
          philadelphia,
        ),
      ).rejects.toThrow("refresh failed");
      await expect(repository.countBy({ name: "Rolled back" })).resolves.toBe(
        1,
      );
      await expect(attributes.countBy({ name: "Sun Focal" })).resolves.toBe(1);
    });

    it("stores an instant as a timestamptz and reads it back as a UTC moment", async () => {
      expect.hasAssertions();

      await service.upsert(
        [event("Instant text", "2026-01-12T06:30:15.250Z")],
        philadelphia,
      );
      const [raw] = await repository.manager.query<
        { end: Date; start: Date }[]
      >(
        `select "start", "end" from calendar_events where name = 'Instant text'`,
      );
      const [row] = await repository.findBy({ name: "Instant text" });

      expect(raw?.start.toISOString()).toBe("2026-01-12T06:30:15.250Z");
      expect(raw?.end.toISOString()).toBe("2026-01-12T06:30:15.250Z");
      expect(moment.isMoment(row?.start) && row.start.toISOString(true)).toBe(
        "2026-01-12T06:30:15.250+00:00",
      );
    });

    it("stores each event with its observer's timezone", async () => {
      expect.hasAssertions();

      const sunset = event("Zoned", "2026-01-11T00:00:00Z");
      await service.upsert([sunset], philadelphia);
      await service.upsert([sunset], sydney);
      const rows = await repository.find({
        order: { latitude: "ASC" },
        where: { name: "Zoned" },
      });

      expect(rows.map(({ timezone }) => timezone)).toStrictEqual([
        "Australia/Sydney",
        "America/New_York",
      ]);
    });

    it("updates a repeated event in place and advances updatedAt", async () => {
      expect.hasAssertions();

      await service.upsert(
        [event("Repeated", "2026-02-10T00:00:00Z")],
        philadelphia,
      );
      const [first] = await repository.findBy({ name: "Repeated" });
      await service.upsert(
        [
          {
            ...event("Repeated", "2026-02-10T00:00:00Z"),
            description: "changed",
          },
        ],
        philadelphia,
      );
      const rows = await repository.findBy({ name: "Repeated" });

      expect(rows).toHaveLength(1);
      expect(rows[0]?.note).toBe("changed");
      expect(rows[0]?.id).toBe(first?.id);
      expect(rows[0]?.createdAt.getTime()).toBe(first?.createdAt.getTime());
      expect(rows[0]?.updatedAt.getTime()).toBeGreaterThan(
        first?.updatedAt.getTime() ?? Number.POSITIVE_INFINITY,
      );
    });

    it("adds separate rows for a second location", async () => {
      expect.hasAssertions();

      const sunrise = event("Sunrise", "2026-03-10T10:00:00Z");
      await service.upsert([sunrise], philadelphia);
      await service.upsert([sunrise], sydney);

      await expect(repository.countBy({ name: "Sunrise" })).resolves.toBe(2);
    });

    it("keeps one row when a batch repeats an event", async () => {
      expect.hasAssertions();

      const twice = event("Twice", "2026-04-10T00:00:00Z");
      await service.upsert([twice, twice], philadelphia);

      await expect(repository.countBy({ name: "Twice" })).resolves.toBe(1);
    });

    it("stores a boundary and a span of the same title and start as two rows", async () => {
      expect.hasAssertions();

      const start = "2026-05-10T00:00:00Z";
      await service.upsert(
        [
          tagged("Shared title", start, ["Sun Focal"]),
          {
            ...tagged("Shared title", start, ["Moon Focal"]),
            end: moment.utc("2026-05-12T00:00:00Z"),
          },
        ],
        philadelphia,
      );
      const rows = await findStoredEvents(database.dataSource, {
        end: moment.utc("2026-05-11T00:00:00Z"),
        latitude: philadelphia.latitude,
        longitude: philadelphia.longitude,
        start: moment.utc("2026-05-09T00:00:00Z"),
      });
      const own = rows
        .filter(({ summary }) => summary === "Shared title")
        .map(({ attributes }) =>
          attributes.filter(
            (attribute) =>
              attribute === "Sun Focal" || attribute === "Moon Focal",
          ),
        );

      expect(own).toHaveLength(2);
      expect(own.toSorted()).toStrictEqual([["Moon Focal"], ["Sun Focal"]]);
    });

    it("stores a span two windows clip at different edges as one open row", async () => {
      expect.hasAssertions();

      const start = "2090-06-01T00:00:00Z";
      const name = "Pluto trine Neptune";

      // A window well before the limit clips at the limit, and Philadelphia's last one at its own edge.
      for (const end of ["2100-12-31T23:59:00Z", "2101-01-01T04:59:00Z"]) {
        await service.upsert([event(name, start, end)], philadelphia);
      }

      const rows = await repository.findBy({ name });

      expect(rows.map((row) => row.end)).toStrictEqual([Infinity]);

      await repository.delete({ name });
    });

    it("stores a title with its stray whitespace tidied", async () => {
      expect.hasAssertions();

      await service.upsert(
        [event("  Spaced   out ", "2026-05-20T00:00:00Z")],
        philadelphia,
      );

      await expect(repository.countBy({ name: "Spaced out" })).resolves.toBe(1);
    });

    it(
      "writes more events than one statement's parameters allow",
      async () => {
        expect.hasAssertions();

        await upsertBulk();

        await expect(
          repository
            .createQueryBuilder("event")
            .where("event.name LIKE 'Bulk %'")
            .getCount(),
        ).resolves.toBe(BULK_COUNT);

        // Later upserts refresh the attribute trees, whose cost grows with the rows.
        await repository.delete({ name: Like("Bulk %") });
      },
      BULK_UPSERT_TIMEOUT_MILLISECONDS,
    );

    describe("attributes", () => {
      /** Saves an attribute; `key` is overridden to let the guards, not the unique key, refuse a repeat. */
      async function attribute(
        name: string,
        parent?: Attribute,
        key?: string,
      ): Promise<Attribute> {
        return attributeRepository(database.dataSource).save({
          key,
          name,
          parent,
          slug: attributePathsService.attributeSlug(name),
        });
      }

      /** The names of the attributes the attribute trees hold above (or beneath) `node`, itself included, after refreshing it. */
      async function treeOf(
        node: Attribute,
        direction: "ancestors" | "descendants",
      ): Promise<string[]> {
        await database.dataSource.query(
          "refresh materialized view attribute_trees",
        );
        const [near, far] =
          direction === "ancestors"
            ? ["descendant_id", "ancestor_id"]
            : ["ancestor_id", "descendant_id"];
        const rows = await database.dataSource.query<{ name: string }[]>(
          `select t."name" from attribute_trees c join attributes t on t.id = c.${far} where c.${near} = $1 order by t."name"`,
          [node.id],
        );

        return rows.map(({ name }) => name);
      }

      /** The name of the node above the one node named `name`. */
      async function parentOf(name: string): Promise<string | undefined> {
        const rows = await database.dataSource.query<{ name: string }[]>(
          `select p."name" from attribute_edges e join attributes p on p.id = e.source_node join attributes c on c.id = e.target_node where c."name" = $1`,
          [name],
        );
        return rows[0]?.name;
      }

      it("resolves ancestors and descendants through the attribute trees", async () => {
        expect.hasAssertions();

        const type = await attribute("Tree type");
        const aspect = await attribute("Tree aspect", type);
        const major = await attribute("Tree major", aspect);
        await attribute("Tree minor", aspect);

        const ancestors = await treeOf(major, "ancestors");
        const descendants = await treeOf(aspect, "descendants");

        expect(ancestors).toStrictEqual([
          "Tree aspect",
          "Tree major",
          "Tree type",
        ]);
        expect(descendants).toStrictEqual([
          "Tree aspect",
          "Tree major",
          "Tree minor",
        ]);
      });

      it("refuses a raw tag no map knows, writing nothing", async () => {
        expect.hasAssertions();

        await expect(
          service.upsert(
            [
              tagged("Unmapped", "2026-05-10T00:00:00Z", ["Moon"]),
              tagged("Unmapped too", "2026-05-10T00:00:00Z", ["moon phase"]),
            ],
            philadelphia,
          ),
        ).rejects.toThrow('"moon phase"');
        await expect(repository.countBy({ name: "Unmapped" })).resolves.toBe(0);
      });

      it("replaces an event's attributes when a re-run changes them", async () => {
        expect.hasAssertions();

        const start = "2026-06-10T00:00:00Z";
        await service.upsert(
          [tagged("Changed tags", start, ["Sun Focal", "Moon Focal"])],
          philadelphia,
        );
        await service.upsert(
          [tagged("Changed tags", start, ["Moon Focal", "Mars Focal"])],
          philadelphia,
        );
        const rows = await findStoredEvents(database.dataSource, {
          end: moment.utc("2026-06-11T00:00:00Z"),
          latitude: philadelphia.latitude,
          longitude: philadelphia.longitude,
          start: moment.utc(start),
        });

        expect(
          rows.map(({ attributes, summary }) => [summary, attributes]),
        ).toStrictEqual([
          ["Changed tags", ["Mars Focal", "Moon Focal", "Perfective"]],
        ]);
      });

      it("links each event of a batch mixing stored and new ones to its own attributes", async () => {
        expect.hasAssertions();

        const start = "2026-08-10T00:00:00Z";
        await service.upsert(
          [tagged("Mixed stored", start, ["Sun Focal"])],
          philadelphia,
        );
        await service.upsert(
          [
            tagged("Mixed new", start, ["Moon Focal"]),
            tagged("Mixed stored", start, ["Mars Focal"]),
          ],
          philadelphia,
        );
        const rows = await findStoredEvents(database.dataSource, {
          end: moment.utc("2026-08-11T00:00:00Z"),
          latitude: philadelphia.latitude,
          longitude: philadelphia.longitude,
          start: moment.utc(start),
        });

        expect(
          rows.map(({ attributes, summary }) => [summary, attributes]),
        ).toStrictEqual([
          ["Mixed new", ["Moon Focal", "Perfective"]],
          ["Mixed stored", ["Mars Focal", "Perfective"]],
        ]);
      });

      it("saves each value once, under its one field, however many events carry it", async () => {
        expect.hasAssertions();

        const aspectTags = ["Simple Aspect", "Major Aspect", "Trine"];

        await service.upsert(
          [tagged("Valued one", "2026-07-10T00:00:00Z", aspectTags)],
          philadelphia,
        );
        await service.upsert(
          [tagged("Valued two", "2026-07-11T00:00:00Z", aspectTags)],
          philadelphia,
        );
        const trines = await attributes.findBy({ name: "Trine" });
        const [trine] = trines;
        const ancestors =
          trine === undefined ? [] : await treeOf(trine, "ancestors");

        expect(trines).toHaveLength(1);
        expect(trine).toMatchObject({
          key: "simple-aspect_trine",
          section: "Major",
        });
        expect(ancestors).toStrictEqual(["Aspect", "Simple Aspect", "Trine"]);
      });

      it("links an Aries ingress to every value that applies", async () => {
        expect.hasAssertions();

        const start = "2026-09-10T00:00:00Z";
        await service.upsert(
          [
            tagged("Aries ingress", start, [
              "Astronomy",
              "Astrology",
              "Ingress",
              "Mars",
              "Aries",
            ]),
          ],
          philadelphia,
        );
        const [row] = await findStoredEvents(database.dataSource, {
          end: moment.utc("2026-09-11T00:00:00Z"),
          latitude: philadelphia.latitude,
          longitude: philadelphia.longitude,
          start: moment.utc(start),
        });
        const fields = await Promise.all(
          ["Aries", "Fire", "Cardinal", "Positive"].map(async (name) =>
            parentOf(name),
          ),
        );

        expect(row?.attributes).toStrictEqual(
          expect.arrayContaining([
            "Aries",
            "Cardinal",
            "Domicile",
            "Fire",
            "Malefic",
            "Mars",
            "Perfective",
            "Personal",
            "Planet",
            "Positive",
            "Sign",
            "Whole Sign",
          ]),
        );
        expect(fields).toStrictEqual([
          "Sign",
          "Element",
          "Modality",
          "Sign Polarity",
        ]);
      });

      it("reuses one node for an attribute many events carry", async () => {
        expect.hasAssertions();

        await service.upsert(
          [
            tagged("Shared one", "2026-05-11T00:00:00Z", ["Sun Focal"]),
            tagged("Shared two", "2026-05-12T00:00:00Z", ["Sun Focal"]),
          ],
          philadelphia,
        );
        await service.upsert(
          [tagged("Shared three", "2026-05-13T00:00:00Z", ["Sun Focal"])],
          sydney,
        );

        await expect(attributes.countBy({ name: "Sun Focal" })).resolves.toBe(
          1,
        );
      });

      it("keeps a name unique among its siblings, roots included", async () => {
        expect.hasAssertions();

        const planet = await attribute("Unique planet");
        const sign = await attribute("Unique sign");
        await attribute("Mars", planet);
        await attribute("Mars", sign);

        await expect(attribute("Mars", planet, "twin-mars")).rejects.toThrow(
          /same name or slug/u,
        );
        await expect(
          attribute("Unique planet", undefined, "twin-planet"),
        ).rejects.toThrow(/another root/u);
      });

      it("stores each written attribute with its slug", async () => {
        expect.hasAssertions();

        await service.upsert(
          [tagged("Slugged", "2026-05-14T00:00:00Z", ["Compound Aspect"])],
          philadelphia,
        );

        await expect(
          attributes.findOneByOrFail({ key: "aspect-type_compound" }),
        ).resolves.toMatchObject({
          slug: "compound",
        });
      });

      it("stores each attribute's menu flags and section and restores them when a rerun finds them changed", async () => {
        expect.hasAssertions();

        await service.upsert(
          [tagged("Flagged one", "2026-05-15T00:00:00Z", ["Aries"])],
          philadelphia,
        );

        const element = await attributes.findOneByOrFail({ key: "element" });
        const aries = await attributes.findOneByOrFail({ key: "sign_aries" });

        expect(element).toMatchObject({
          isFilterable: true,
          isSelectable: true,
          isSortable: true,
          section: null,
        });
        expect(aries).toMatchObject({
          isFilterable: true,
          isSelectable: false,
          section: null,
        });

        await attributes.update(element.id, {
          isSortable: false,
          section: "Other",
        });
        await service.upsert(
          [tagged("Flagged two", "2026-05-16T00:00:00Z", ["Aries"])],
          philadelphia,
        );

        await expect(
          attributes.findOneByOrFail({ key: "element" }),
        ).resolves.toMatchObject({
          isSortable: true,
          section: null,
        });
      });

      it("refuses two children of one parent whose names slug alike", async () => {
        expect.hasAssertions();

        const resolver = database.module.get(AttributesService, {
          strict: false,
        });
        const resolve = async (path: AttributePath): Promise<unknown> =>
          database.dataSource.transaction(async (manager) =>
            resolver.resolve(manager, [path]),
          );

        await resolve(["Body"]);
        await attributes.delete({ key: "body_pallas" });
        await attribute(
          "PALLAS",
          await attributes.findOneByOrFail({ key: "body" }),
        );

        await expect(resolve(["Body", "Pallas"])).rejects.toThrow(
          'share the slug "pallas" under',
        );
        await attributes.delete({ name: "PALLAS" });
      });

      it("seeds the full known taxonomy once, and a rerun changes nothing", async () => {
        expect.hasAssertions();

        await service.seedKnownAttributes();
        const stored = await attributes.find({ order: { key: "asc" } });
        await service.seedKnownAttributes();
        const keys = new Set(stored.map(({ key }) => key));

        expect(keys).toContain("root_event");
        expect(keys).toContain("kind_eclipse");
        expect(keys).toContain("sign-portion_whole-sign");
        expect(keys).not.toContain("event-subtype");
        expect(keys).toContain("compound-size_12-bodies");
        expect(keys).toContain("eclipse-type_penumbral-lunar");
        expect(keys).toContain("body_north-lunar-node");
        expect(keys).not.toContain("body_south-lunar-node");
        await expect(
          attributes.find({ order: { key: "asc" } }),
        ).resolves.toStrictEqual(stored);
      });
    });

    it(
      "writes every known attribute exactly as a run resolves it",
      { timeout: UPSERT_TIMEOUT_MILLISECONDS },
      async () => {
        expect.hasAssertions();

        // It only writes the flat tags where old ones are stored, so store one and run it again.
        await database.dataSource.query(`delete from attributes`);
        await database.dataSource.query(`delete from calendar_events`);
        // The kind, the names, the Earth, the merges, the levels, the rename, the body links, the section column, the event move.
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.undoLastMigration();
        await database.dataSource.query(
          `insert into tags ("key", name, slug) values ('body', 'Body', 'body')`,
        );
        await database.dataSource.runMigrations();

        const stored = async (): Promise<unknown> =>
          database.dataSource.query(
            `select t.*, array(select source_node from attribute_edges where target_node = t.id) as parents from attributes t order by t."key"`,
          );
        const migrated = await stored();
        const metadata = database.module.get(AttributeMetadataService, {
          strict: false,
        });
        const paths = metadata.knownAttributePaths();

        await database.dataSource.transaction(async (manager) =>
          database.module
            .get(AttributesService, { strict: false })
            .resolve(manager, paths),
        );

        expect(migrated).toHaveLength(paths.length + metadata.roots.length);
        await expect(stored()).resolves.toStrictEqual(migrated);
      },
    );
  },
);
