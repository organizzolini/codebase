import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClassifyService } from "../classify/classify.service";
import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { FriendlinessService } from "./friendliness.service";

// The CI runner is 5 to 7 times slower than a laptop, so the build gets room.
const TIMEOUT = 5_000;

describe(FriendlinessService, () => {
  let service: FriendlinessService;
  let classifyService: ClassifyService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(FriendlinessService, {
      providers: [DivisorsService, SievesService],
    }));
    ({ instance: classifyService } = await buildTestingModule(ClassifyService, {
      providers: [DivisorsService, SievesService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FriendlinessService, {
      providers: [DivisorsService, SievesService],
    });

    expect(instance).toBeInstanceOf(FriendlinessService);
  });

  describe("friendliness", () => {
    let range: ReturnType<ClassifyService["createRangeContext"]>;
    beforeAll(() => {
      range = classifyService.createRangeContext(1000);
    });

    it(
      "tags 5 as solitary, since gcd(5, sigma(5)) = 1",
      () => {
        expect(service.friendliness(5n, range)).toBe("solitary");
      },
      TIMEOUT,
    );

    it(
      "tags 6 and 28 as friendly, sharing abundancy 2",
      () => {
        expect(service.friendliness(6n, range)).toBe("friendly");
        expect(service.friendliness(28n, range)).toBe("friendly");
      },
      TIMEOUT,
    );

    it(
      "tags 10 as unknown",
      () => {
        expect(service.friendliness(10n, range)).toBe("unknown");
      },
      TIMEOUT,
    );

    it(
      "computes 6 as unknown when its only friend lies above the context's max",
      () => {
        expect(
          service.computeFriendliness(
            6n,
            classifyService.createRangeContext(10),
          ),
        ).toBe("unknown");
      },
      TIMEOUT,
    );

    it(
      "throws a RangeError for n above the context's max",
      () => {
        expect(() =>
          service.friendliness(11n, classifyService.createRangeContext(10)),
        ).toThrow(RangeError);
      },
      TIMEOUT,
    );

    it(
      "throws a RangeError for a known value above the context's max, before its lookup",
      () => {
        expect(() =>
          service.friendliness(24n, classifyService.createRangeContext(10)),
        ).toThrow(RangeError);
      },
      TIMEOUT,
    );

    it(
      "throws a RangeError rather than read past a sigma table shorter than max",
      () => {
        const truncated = {
          ...classifyService.createRangeContext(10),
          sigma: new Int32Array(3),
        };

        expect(() => service.computeFriendliness(5n, truncated)).toThrow(
          RangeError,
        );
      },
      TIMEOUT,
    );

    it(
      "answers repeated calls on one context alike",
      () => {
        const first = [6n, 10n, 28n].map((n) => service.friendliness(n, range));

        expect(first).toStrictEqual(["friendly", "unknown", "friendly"]);
        expect(
          [6n, 10n, 28n].map((n) => service.friendliness(n, range)),
        ).toStrictEqual(first);
      },
      TIMEOUT,
    );
  });
});
