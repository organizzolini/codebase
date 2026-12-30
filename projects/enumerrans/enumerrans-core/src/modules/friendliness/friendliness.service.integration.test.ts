import { readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClassifyService } from "../classify/classify.service";
import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { FRIENDLINESS_KNOWN_RESULTS } from "./friendliness.constants";
import { FriendlinessService } from "./friendliness.service";

import type { RangeContext } from "../classify/classify.types";

const MAX = 10_000;

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;

let context: RangeContext;

/** The OEIS terms of a fixture, read from its checked-in file. */
function readTerms(fixture: string): { value: bigint }[] {
  return readFileSync(
    new URL(
      `../../../testing/fixtures/friendliness/${fixture}`,
      import.meta.url,
    ),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) =>
      line.split(" ").map((term) => ({ value: BigInt(term) })),
    );
}

describe(FriendlinessService, () => {
  let classifyService: ClassifyService;
  let service: FriendlinessService;

  beforeAll(async () => {
    ({ instance: classifyService } = await buildTestingModule(ClassifyService, {
      providers: [DivisorsService, SievesService],
    }));
    ({ instance: service } = await buildTestingModule(FriendlinessService, {
      providers: [DivisorsService, SievesService],
    }));
  });

  describe("friendliness over n = 1 to 10000", () => {
    beforeAll(() => {
      context = classifyService.createRangeContext(MAX);
    }, TIMEOUT);

    it.each(readTerms("a074902.txt"))(
      "tags $value as friendly",
      ({ value }) => {
        expect(service.friendliness(value, context)).toBe("friendly");
      },
      TIMEOUT,
    );

    it.each(readTerms("a095739.txt"))(
      "tags $value as solitary",
      ({ value }) => {
        expect(service.friendliness(value, context)).toBe("solitary");
      },
      TIMEOUT,
    );

    it.each(FRIENDLINESS_KNOWN_RESULTS)(
      "keeps the computed friendliness of $value and reports its known one",
      (entry) => {
        expect(service.computeFriendliness(entry.value, context)).toBe(
          entry.computed,
        );
        expect(entry.computed).not.toBe(entry.known);
        expect(service.friendliness(entry.value, context)).toBe(entry.known);
      },
      TIMEOUT,
    );
  });
});
