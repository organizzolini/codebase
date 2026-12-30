import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AspectEventFormattingModule } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { COMPOUND_PATTERNS } from "./compound-patterns.constants";
import { CompoundPatternsService } from "./compound-patterns.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";
import type { CompoundPattern } from "./compound-patterns.types";

const BODIES: readonly Body[] = [
  "sun",
  "moon",
  "mars",
  "jupiter",
  "venus",
  "saturn",
];

/** A pattern's aspects, its positions filled by `bodies` in order. */
function edgesOf(
  pattern: CompoundPattern,
  bodies: readonly Body[] = BODIES,
): AspectBodies[] {
  return pattern.edges.flatMap(([from, to, aspect]) => {
    const first = bodies[from];
    const second = bodies[to];
    return first && second ? [{ aspect, bodies: [first, second] }] : [];
  });
}

/** The events of the named pattern, leaving out the smaller ones it holds. */
function only(
  name: string,
  events: DetectedCalendarEvent[],
): DetectedCalendarEvent[] {
  return events.filter(({ tags }) => tags.includes(_.startCase(name)));
}

/** Each pattern's symbols and bodies, its positions filled by `BODIES`. */
const TITLES: Readonly<
  Record<
    CompoundPattern["name"],
    { focal?: string; size: string; title: string }
  >
> = {
  boomerang: {
    focal: "Mars",
    size: "Quadruple",
    title: "🪃♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  butterfly: {
    size: "Quadruple",
    title: "🦋♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  cradle: {
    size: "Quadruple",
    title: "🛏♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  "grand cross": {
    size: "Quadruple",
    title: "➕♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  "grand trine": {
    size: "Triple",
    title: "△♂️🌙☀️ Mars, Moon, Sun",
  },
  hammer: {
    focal: "Mars",
    size: "Triple",
    title: "🔨🌙☀️♂️ Mars, Moon, Sun",
  },
  hexagram: {
    size: "Sextuple",
    title: "🔯♃♂️🌙♄☀️♀️ Jupiter, Mars, Moon, Saturn, Sun, Venus",
  },
  hourglass: {
    size: "Quadruple",
    title: "⏳♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  kite: {
    focal: "Jupiter",
    size: "Quadruple",
    title: "🪁♂️🌙☀️♃ Jupiter, Mars, Moon, Sun",
  },
  "mystic rectangle": {
    size: "Quadruple",
    title: "🚪♃♂️🌙☀️ Jupiter, Mars, Moon, Sun",
  },
  pentagram: {
    size: "Quintuple",
    title: "⭐♃♂️🌙☀️♀️ Jupiter, Mars, Moon, Sun, Venus",
  },
  "t-square": {
    focal: "Mars",
    size: "Triple",
    title: "⊤🌙☀️♂️ Mars, Moon, Sun",
  },
  yod: {
    focal: "Mars",
    size: "Triple",
    title: "⚛🌙☀️♂️ Mars, Moon, Sun",
  },
};

describe(CompoundPatternsService, () => {
  let service: CompoundPatternsService;

  const minute = moment.utc("2026-03-21T12:00:00.000Z");
  const testingModuleOptions = {
    imports: [AspectEventFormattingModule, CompoundShapesModule],
  };

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      CompoundPatternsService,
      testingModuleOptions,
    ));
  });

  const detect = (
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
  ): DetectedCalendarEvent[] =>
    service.detect({ currentAspectBodies, minute, previousAspectBodies });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CompoundPatternsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(CompoundPatternsService);
  });

  it.each(COMPOUND_PATTERNS.map((pattern) => [pattern.name, pattern] as const))(
    "titles a %s the same whatever order its aspects are in",
    (name, pattern) => {
      const { focal, size, title } = TITLES[name];
      const edges = edgesOf(pattern);
      const reversed = edges
        .toReversed()
        .map(({ aspect, bodies: [first, second] }): AspectBodies => ({
          aspect,
          bodies: [second, first],
        }));
      const names = [
        "Jupiter",
        "Mars",
        "Moon",
        "Saturn",
        "Sun",
        "Venus",
      ].filter((body) => title.includes(body));
      const note = focal ? ` (${focal} focal)` : "";
      const expected = [
        {
          description: `${names.join(", ")} ${name} forming${note}`,
          end: minute,
          start: minute,
          summary: `${title} ${name}${note}`,
          tags: [
            "Astronomy",
            "Astrology",
            "Compound Aspect",
            `${size} Aspect`,
            _.startCase(name),
            "Forming",
            ...names,
            ...(focal ? [`${focal} Focal`] : []),
          ],
        },
      ];

      expect(only(name, detect(edges, edges.slice(1)))).toStrictEqual(expected);
      expect(only(name, detect(reversed, reversed.slice(1)))).toStrictEqual(
        expected,
      );
    },
  );

  describe.each(
    COMPOUND_PATTERNS.map((pattern) => [pattern.name, pattern] as const),
  )("for a %s", (name, pattern) => {
    const edges = edgesOf(pattern);
    const detectNamed = (
      ...snapshots: Parameters<typeof detect>
    ): DetectedCalendarEvent[] => only(name, detect(...snapshots));
    const phasesOf = (events: DetectedCalendarEvent[]): string[] =>
      events.flatMap(({ tags }) =>
        tags.filter((tag) => ["Dissolving", "Forming"].includes(tag)),
      );

    it("forms or dissolves with each one of its aspects", () => {
      for (const missing of edges) {
        const others = edges.filter((edge) => edge !== missing);

        expect(phasesOf(detectNamed(edges, others))).toStrictEqual(["Forming"]);
        expect(phasesOf(detectNamed(others, edges))).toStrictEqual([
          "Dissolving",
        ]);
      }
    });

    it("detects nothing while it holds, or while an aspect is missing", () => {
      expect(detectNamed(edges, edges)).toStrictEqual([]);
      expect(detectNamed(edges.slice(1), edges.slice(2))).toStrictEqual([]);
      expect(detectNamed([], [])).toStrictEqual([]);
    });

    it("detects nothing when one of its aspects is another", () => {
      const [first, ...others] = edges;
      const wrong: AspectBodies[] = first
        ? [{ ...first, aspect: "septile" }, ...others]
        : [];

      expect(detectNamed(wrong, others)).toStrictEqual([]);
    });
  });
});
