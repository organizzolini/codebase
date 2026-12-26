import { readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { CYCLE_TAGS, MAX_SEQUENCE_TERM } from "./sequences.constants";
import { SequencesService } from "./sequences.service";

import type {
  SequenceFate,
  SequenceFates,
  SequenceKind,
} from "./sequences.types";

const DIVISORS = new DivisorsService();

// The CI runner is 5 to 7 times slower than a laptop, so the sweeps get room.
const TIMEOUT = 300_000;

/** The last number of the OEIS A115350 table. */
const A115350_MAXIMUM = 12_572;

/** A115350 ends these at a prime; Garambois lists them open. */
const OPEN_PAST_50_DIGITS = [
  1248, 2280, 3556, 3612, 3630, 4170, 4392, 4920, 5898, 5910, 5946, 5958, 6160,
  6244, 6300, 6402, 6882, 6978, 6990, 7080, 7482, 7596, 7698, 7710, 7950, 8190,
  8262, 8346, 8358, 8476, 8632, 8648, 8802, 9000, 9008, 9354, 9366, 9786, 9798,
  9848, 9858, 10200, 10842, 10866, 10878, 10902, 10938, 10950, 11144, 11264,
  11298, 11394, 11502, 11670, 11696, 12138, 12450,
];

/** The one number A115350 leaves open that Garambois's database has ended. */
const ENDED_SINCE_A115350 = 2850;

/** The fate tag A115350 implies: -1 is open, else the prime or cycle it ends at. */
function a115350Tag(n: number, end: number): string {
  if (end === -1) return "unresolved";
  const { cycleStart, terms } = walk(end, "aliquot");
  // A prime, or 1, is where a terminating sequence ends.
  if (cycleStart !== 0) return "terminates";
  const shape =
    terms.length === 1 ? "one" : terms.length === 2 ? "two" : "longer";

  return CYCLE_TAGS.aliquot[terms.includes(n) ? "holdsN" : "missesN"][shape];
}

/** The next term of the kind's rule, computed with bigint. */
function nextTerm(term: number, kind: SequenceKind): number {
  return (
    Number(DIVISORS.divisorSum(BigInt(term))) -
    term -
    (kind === "aliquot" ? 0 : 1)
  );
}

/** The number of each line of a checked-in OEIS fixture, header lines aside. */
function readFixture(name: string): number[][] {
  return readFileSync(
    new URL(`../../../testing/fixtures/sequences/${name}`, import.meta.url),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => line.split(" ").map(Number));
}

/** The terms of n's sequence by plain walking, and where a cycle starts in them. */
function walk(
  n: number,
  kind: SequenceKind,
): { cycleStart: number; terms: number[] } {
  const terms: number[] = [];
  let term = n;
  while (term > 0 && term <= MAX_SEQUENCE_TERM && !terms.includes(term)) {
    terms.push(term);
    term = nextTerm(term, kind);
  }
  if (term === 0) terms.push(0);

  return { cycleStart: terms.indexOf(term), terms };
}

/** The fate by plain walking, or undefined when a term passes the limit. */
function walkedFate(n: number, kind: SequenceKind): SequenceFate | undefined {
  const { cycleStart, terms } = walk(n, kind);
  const length = terms.length - 1;
  if (terms.at(-1) === 0 || (n === 1 && kind === "quasi-aliquot")) {
    const tag = kind === "aliquot" ? "terminates" : "quasi-terminates";

    return { length, tag };
  }
  if (cycleStart === -1) return undefined;
  const size = terms.length - cycleStart;
  const shape = size === 1 ? "one" : size === 2 ? "two" : "longer";
  const holds = cycleStart === 0 ? "holdsN" : "missesN";

  return { length, tag: CYCLE_TAGS[kind][holds][shape] };
}

describe(SequencesService, () => {
  let service: SequencesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SequencesService, {
      providers: [SievesService, DivisorsService],
    }));
  });

  describe("sequenceFates", () => {
    let fates: SequenceFates;

    beforeAll(() => {
      fates = service.sequenceFates(A115350_MAXIMUM);
    }, TIMEOUT);

    it.each<SequenceKind>(["aliquot", "quasi-aliquot"])(
      "agrees to 10000 with a plain %s walk wherever it ends within the limit",
      (kind) => {
        const differences: {
          fate: SequenceFate;
          n: number;
          walked: SequenceFate | undefined;
        }[] = [];
        for (let n = 1; n <= 10_000; n++) {
          const walked = walkedFate(n, kind);
          const fate = service.sequenceFateOf(fates, kind, n);
          const agrees =
            walked === undefined
              ? fate.length === null
              : walked.tag === fate.tag && walked.length === fate.length;
          if (!agrees) differences.push({ fate, n, walked });
        }

        expect(differences).toStrictEqual([]);
      },
      TIMEOUT,
    );

    it(
      "agrees with OEIS A115350 to 12572, apart from where the 10^50 stop differs",
      () => {
        const rows = readFixture("a115350.txt");
        const differences = rows
          .map(([n = 0, end = 0]) => ({
            computed: service.sequenceFateOf(fates, "aliquot", n).tag,
            listed: a115350Tag(n, end),
            n,
          }))
          .filter(({ computed, listed }) => computed !== listed);

        expect(rows).toHaveLength(A115350_MAXIMUM);
        expect(differences).toStrictEqual(
          [...OPEN_PAST_50_DIGITS, ENDED_SINCE_A115350]
            .toSorted((a, b) => a - b)
            .map((n) =>
              n === ENDED_SINCE_A115350
                ? { computed: "terminates", listed: "unresolved", n }
                : { computed: "unresolved", listed: "terminates", n },
            ),
        );
      },
      TIMEOUT,
    );

    it("leaves every A131884 member unresolved", () => {
      const members = readFixture("a131884.txt").flat();

      expect(members).toHaveLength(45);
      expect(
        members.filter(
          (n) =>
            service.sequenceFateOf(fates, "aliquot", n).tag !== "unresolved",
        ),
      ).toStrictEqual([]);
    });

    it(
      "gives as many numbers up to 1000000 each fate as Garambois's database does",
      () => {
        const million = service.sequenceFates(1_000_000);
        const counts: Partial<Record<string, number>> = {};
        for (const kind of ["aliquot", "quasi-aliquot"] as const) {
          for (let n = 1; n <= 1_000_000; n++) {
            const { tag } = service.sequenceFateOf(million, kind, n);
            counts[tag] = (counts[tag] ?? 0) + 1;
          }
        }

        // No quasi-unresolved: no quasi walk up to here passes the search limit.
        expect(counts).toStrictEqual({
          amicable: 82,
          aspiring: 6805,
          betrothed: 33,
          perfect: 4,
          "quasi-socially-aspiring": 17_867,
          "quasi-terminates": 982_100,
          sociable: 33,
          "socially-aspiring": 10_989,
          terminates: 803_453,
          unresolved: 178_634,
        });
      },
      TIMEOUT,
    );
  });
});
