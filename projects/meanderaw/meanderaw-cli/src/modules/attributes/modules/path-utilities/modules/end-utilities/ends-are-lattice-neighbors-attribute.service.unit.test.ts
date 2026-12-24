import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { EndUtilitiesService } from "./end-utilities.service";
import { EndsAreLatticeNeighborsAttributeService } from "./ends-are-lattice-neighbors-attribute.service";

describe(EndsAreLatticeNeighborsAttributeService, () => {
  let contextService: AttributeContextService;
  let service: EndsAreLatticeNeighborsAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      EndsAreLatticeNeighborsAttributeService,
      {
        imports: [CodeModule, ConnectivityModule, MatrixModule],
        providers: [AttributeContextService, EndUtilitiesService],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      EndsAreLatticeNeighborsAttributeService,
      {
        mocks: [ConnectivityService, EndUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(EndsAreLatticeNeighborsAttributeService);
  });

  it.each([
    {
      code: { columns: 1, digits: "", repeats: 1, rows: 0 },
      expected: false,
      shape: "an empty Code",
    },
    {
      code: { columns: 1, digits: "0", repeats: 1, rows: 1 },
      expected: false,
      shape: "a lone bare point",
    },
    {
      code: { columns: 2, digits: "21", repeats: 1, rows: 1 },
      expected: true,
      shape: "an open chain",
    },
    {
      code: { columns: 2, digits: "2100", repeats: 1, rows: 2 },
      expected: true,
      shape: "an isolated horizontal dash",
    },
    {
      code: { columns: 2, digits: "4080", repeats: 1, rows: 2 },
      expected: true,
      shape: "an isolated vertical dash",
    },
    {
      code: { columns: 2, digits: "4488", repeats: 1, rows: 2 },
      expected: true,
      shape: "an i shape",
    },
    {
      code: { columns: 2, digits: "40a1", repeats: 1, rows: 2 },
      expected: false,
      shape: "an L shape whose ends sit diagonally apart",
    },
    {
      code: { columns: 2, digits: "44a9", repeats: 1, rows: 2 },
      expected: true,
      shape: "a U shape",
    },
    {
      code: { columns: 2, digits: "65a9", repeats: 1, rows: 2 },
      expected: false,
      shape: "a closed O shape with no free ends",
    },
    {
      code: { columns: 2, digits: "9a56", repeats: 1, rows: 2 },
      expected: false,
      shape: "a plus shape with no free ends",
    },
    {
      code: { columns: 1, digits: "7", repeats: 1, rows: 1 },
      expected: false,
      shape: "a T-junction",
    },
    {
      code: { columns: 1, digits: "f", repeats: 1, rows: 1 },
      expected: false,
      shape: "an X-junction",
    },
    {
      code: { columns: 3, digits: "102", repeats: 1, rows: 1 },
      expected: true,
      shape: "a dash whose ends are neighbors only across the tile crossing",
    },
  ])("reports $expected for $shape", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
