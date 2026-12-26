import { readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { readValues } from "../../../testing/classify.fixtures";
import { DivisorsService } from "../divisors/divisors.service";

import { SievesService } from "./sieves.service";

// Counting to 1,000,000 took 7.3 s on a full CI runner, against 0.6 s on an idle machine.
const TIMEOUT = 20_000;

/** The OEIS terms for n = 1 to 10,000 of a divisors fixture. */
function readTerms(fixture: string): number[] {
  return readFileSync(
    new URL(`../../../testing/fixtures/divisors/${fixture}`, import.meta.url),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) => line.split(" ").map(Number));
}

/** The values from 2 to maximum that no s(m) takes. */
function untouchableUpTo(reached: Uint8Array, maximum: number): number[] {
  return Array.from({ length: maximum - 1 }, (_, index) => index + 2).filter(
    (value) => reached[value] === 0,
  );
}

describe(SievesService, () => {
  let service: SievesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SievesService, {
      providers: [DivisorsService],
    }));
  });

  describe("sieves over a whole range", () => {
    describe("reachedAliquotSums", () => {
      it("leaves OEIS A005114 unreached up to 10,000, 1,212 numbers", () => {
        const reached = service.reachedAliquotSums(
          service.divisorSieve(10_001),
        );
        const untouchable = untouchableUpTo(reached, 10_000);

        expect(untouchable).toHaveLength(1212);
        expect(untouchable).toStrictEqual(
          readValues("records/a005114.txt").filter((n) => n <= 10_000),
        );
        // The quasi tags of 10,000 read one past the range.
        expect(reached[10_001]).toBe(1);
      });

      it(
        "finds 150,232 untouchable numbers up to 1,000,000",
        () => {
          const reached = service.reachedAliquotSums(
            service.divisorSieve(1_000_001),
          );

          expect(untouchableUpTo(reached, 1_000_000)).toHaveLength(150_232);
        },
        TIMEOUT,
      );
    });

    describe("divisorSieve", () => {
      let sieve: ReturnType<SievesService["divisorSieve"]>;
      beforeAll(() => {
        sieve = service.divisorSieve(10_000);
      });

      it.each([
        ["divisorCount", "a000005.txt"],
        ["sigma", "a000203.txt"],
        ["unitarySigma", "a034448.txt"],
        ["biUnitarySigma", "a188999.txt"],
        ["infinitarySigma", "a049417.txt"],
      ] as const)("fills %s as OEIS %s", (table, fixture) => {
        expect([...sieve[table].subarray(1)]).toStrictEqual(readTerms(fixture));
      });
    });
  });
});
