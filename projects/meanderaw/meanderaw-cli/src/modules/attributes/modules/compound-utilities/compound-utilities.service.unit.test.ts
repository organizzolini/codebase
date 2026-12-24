import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CrossCountAttributeService } from "../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";

import { CompoundUtilitiesService } from "./compound-utilities.service";

import type { AttributeContext } from "../../attributes.types";

describe(CompoundUtilitiesService, () => {
  const context: AttributeContext = {
    code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
    columns: 1,
    matrix: [[{ east: false, north: false, south: false, west: false }]],
    rows: 1,
  };
  const counts = { crossCount: 0, forkCount: 0 };
  let service: CompoundUtilitiesService;

  beforeAll(async () => {
    const built = await buildTestingModule(CompoundUtilitiesService, {
      providers: [
        {
          provide: CrossCountAttributeService,
          useValue: { compute: (): number => counts.crossCount },
        },
        {
          provide: ForkCountAttributeService,
          useValue: { compute: (): number => counts.forkCount },
        },
      ],
    });

    service = built.instance;
  });

  beforeEach(() => {
    Object.assign(counts, { crossCount: 0, forkCount: 0 });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CompoundUtilitiesService, {
      mocks: [CrossCountAttributeService, ForkCountAttributeService],
    });

    expect(instance).toBeInstanceOf(CompoundUtilitiesService);
  });

  it.each([
    { crossCount: 0, expected: true, forkCount: 0 },
    { crossCount: 0, expected: false, forkCount: 1 },
    { crossCount: 1, expected: false, forkCount: 0 },
    { crossCount: 2, expected: false, forkCount: 3 },
  ])(
    "reports junction-free $expected for $forkCount forks and $crossCount crosses",
    ({ crossCount, expected, forkCount }) => {
      Object.assign(counts, { crossCount, forkCount });

      expect(service.isJunctionFree(context)).toBe(expected);
    },
  );
});
