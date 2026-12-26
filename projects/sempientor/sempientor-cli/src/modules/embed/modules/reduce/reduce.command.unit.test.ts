import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorPlaceAxesService,
  SempientorProbeExpressionsService,
  SempientorReduceDomainService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReduceCommand } from "./reduce.command";

const PROVIDERS = [
  SempientorPlaceAxesService,
  SempientorProbeExpressionsService,
];

const SEED = "00000000-0000-4000-8000-000000000001";
const SUMMARY = {
  maximum: 1,
  mean: 0.12345,
  minimum: -1,
  negative: [],
  negativeCoordinate: -1,
  poleDistance: 1,
  positive: [],
  positiveCoordinate: 1,
  spread: 0.5,
};
const POINT = {
  gloss: "a quiet end",
  lemma: "hush",
  partOfSpeech: "noun",
  senseId: "sense",
};

describe(ReduceCommand, () => {
  /** The command with the service mocked. */
  async function build(): ReturnType<typeof buildTestingModule<ReduceCommand>> {
    return buildTestingModule(ReduceCommand, {
      mocks: [SempientorReduceDomainService],
      providers: PROVIDERS,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReduceCommand, {
      mocks: [SempientorReduceDomainService],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ReduceCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ReduceCommand, {
      mocks: [SempientorReduceDomainService],
      providers: PROVIDERS,
    });
  });

  it("returns the options as given", async () => {
    const { instance } = await build();

    expect(instance.parseAxis("a=b vs c")).toStrictEqual(["a=b vs c"]);
    expect(instance.parseAxis("d=e vs f", ["a=b vs c"])).toStrictEqual([
      "a=b vs c",
      "d=e vs f",
    ]);
    expect(instance.parseLimit("7")).toBe(7);
    expect(instance.parsePartOfSpeech("noun")).toBe("noun");
    expect(instance.parseSize("40")).toBe(40);
    expect(() => instance.parseLimit("7abc")).toThrow("--limit needs");
    expect(() => instance.parseSize("")).toThrow("--size needs");
  });

  it("reduces the seed's domain and logs the axes and the first points", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await build();
    const service = mock(SempientorReduceDomainService);

    service.reduceDomain.mockResolvedValue({
      axes: [
        { ...SUMMARY, name: "size" },
        { ...SUMMARY, name: "age" },
      ],
      points: [
        { ...POINT, coordinates: [0.51234, -0.2] },
        { ...POINT, coordinates: [0, 1] },
      ],
    });

    await instance.run([SEED], {
      axis: [`size=${SEED} vs ${SEED}`, `age=${SEED} vs ${SEED}`],
      limit: 1,
      partOfSpeech: "noun",
      size: 30,
    });

    expect(service.reduceDomain).toHaveBeenCalledExactlyOnceWith({
      axes: [
        {
          name: "size",
          negative: [{ sense: SEED, weight: 1 }],
          positive: [{ sense: SEED, weight: 1 }],
        },
        {
          name: "age",
          negative: [{ sense: SEED, weight: 1 }],
          positive: [{ sense: SEED, weight: 1 }],
        },
      ],
      partOfSpeech: "noun",
      seeds: [{ sense: SEED, weight: 1 }],
      size: 30,
    });
    expect(logger.log).toHaveBeenCalledWith(
      "📐 Reduced the domain",
      undefined,
      {
        axes: [
          {
            maximum: 1,
            mean: 0.123,
            minimum: -1,
            name: "size",
            poleDistance: 1,
            spread: 0.5,
          },
          {
            maximum: 1,
            mean: 0.123,
            minimum: -1,
            name: "age",
            poleDistance: 1,
            spread: 0.5,
          },
        ],
        domainSize: 2,
        points: [
          {
            coordinates: { age: -0.2, size: 0.512 },
            gloss: "a quiet end",
            lemma: "hush",
            partOfSpeech: "noun",
            rank: 1,
            senseId: "sense",
          },
        ],
      },
    );
  });

  it("passes no axes, part of speech or size when none is given and lists 20 points", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await build();
    const service = mock(SempientorReduceDomainService);

    service.reduceDomain.mockResolvedValue({
      axes: [{ ...SUMMARY, name: "size" }],
      points: Array.from({ length: 25 }, () => ({
        ...POINT,
        coordinates: [0.5],
      })),
    });

    await instance.run([SEED], {});

    expect(service.reduceDomain).toHaveBeenCalledExactlyOnceWith({
      axes: [],
      partOfSpeech: undefined,
      seeds: [{ sense: SEED, weight: 1 }],
      size: undefined,
    });
    expect(logger.log).toHaveBeenCalledWith(
      "📐 Reduced the domain",
      undefined,
      {
        axes: expect.any(Array) as unknown[],
        domainSize: 25,
        points: Array.from({ length: 20 }, (_, index) =>
          expect.objectContaining({ rank: index + 1 }),
        ) as unknown[],
      },
    );
  });
});
