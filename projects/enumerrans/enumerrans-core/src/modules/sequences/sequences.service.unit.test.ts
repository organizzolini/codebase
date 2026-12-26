import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { SequencesService } from "./sequences.service";

import type { SequenceFates, SequenceKind } from "./sequences.types";

const PROVIDERS = [DivisorsService, SievesService];

/** The fates to 12,496, the smallest sociable number. */
const MAXIMUM = 12_496;

describe(SequencesService, () => {
  let service: SequencesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SequencesService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SequencesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SequencesService);
  });

  describe("sequences", () => {
    describe("sequenceFates", () => {
      let fates: SequenceFates;

      beforeAll(() => {
        fates = service.sequenceFates(MAXIMUM);
      });

      it.each<[number, SequenceKind, string, null | number]>([
        [1, "aliquot", "terminates", 1],
        [2, "aliquot", "terminates", 2],
        [6, "aliquot", "perfect", 0],
        [25, "aliquot", "aspiring", 1],
        [95, "aliquot", "aspiring", 2],
        [220, "aliquot", "amicable", 1],
        [284, "aliquot", "amicable", 1],
        [562, "aliquot", "socially-aspiring", 2],
        [12_496, "aliquot", "sociable", 4],
        [276, "aliquot", "unresolved", null],
        [306, "aliquot", "unresolved", null],
        [840, "aliquot", "terminates", null],
        [1, "quasi-aliquot", "quasi-terminates", 0],
        [2, "quasi-aliquot", "quasi-terminates", 1],
        [48, "quasi-aliquot", "betrothed", 1],
        [75, "quasi-aliquot", "betrothed", 1],
        [92, "quasi-aliquot", "quasi-socially-aspiring", 2],
      ])("gives %i its %s fate %s, of length %s", (n, kind, tag, length) => {
        expect(service.sequenceFateOf(fates, kind, n)).toStrictEqual({
          length,
          tag,
        });
      });

      it("refuses a number outside the range it was built for", () => {
        expect(() =>
          service.sequenceFateOf(fates, "aliquot", MAXIMUM + 1),
        ).toThrow(RangeError);
        expect(() => service.sequenceFateOf(fates, "aliquot", 0)).toThrow(
          RangeError,
        );
      });

      it("refuses a range the published lists do not cover", () => {
        expect(() => service.sequenceFates(1_000_001)).toThrow(RangeError);
      });
    });

    describe("rootsOfGaps", () => {
      it("adds each gap to the root before it", () => {
        expect(service.rootsOfGaps("\n276 30\n90\n")).toStrictEqual([
          276, 306, 396,
        ]);
      });

      it.each(["", "276 3O 90", "276 0", "276 -30", "276 1.5", "276,30"])(
        "refuses %j, whose gaps are not all positive whole numbers",
        (gaps) => {
          expect(() => service.rootsOfGaps(gaps)).toThrow(RangeError);
        },
      );
    });
  });
});
