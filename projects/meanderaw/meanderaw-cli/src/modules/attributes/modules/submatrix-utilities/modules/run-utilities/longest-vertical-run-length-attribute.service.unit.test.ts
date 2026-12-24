import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";

import { LongestVerticalRunLengthAttributeService } from "./longest-vertical-run-length-attribute.service";
import { RunUtilitiesService } from "./run-utilities.service";

describe(LongestVerticalRunLengthAttributeService, () => {
  let contextService: AttributeContextService;
  let service: LongestVerticalRunLengthAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      LongestVerticalRunLengthAttributeService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [AttributeContextService, RunUtilitiesService],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      LongestVerticalRunLengthAttributeService,
      {
        mocks: [RunUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(LongestVerticalRunLengthAttributeService);
  });

  it.each([
    { code: { columns: 1, digits: "", repeats: 1, rows: 0 }, expected: 0 },
    { code: { columns: 2, digits: "ecf0", repeats: 1, rows: 2 }, expected: 2 },
    { code: { columns: 2, digits: "21", repeats: 1, rows: 1 }, expected: 0 },
    { code: { columns: 2, digits: "4488", repeats: 1, rows: 2 }, expected: 1 },
    { code: { columns: 2, digits: "40a1", repeats: 1, rows: 2 }, expected: 1 },
    { code: { columns: 1, digits: "7", repeats: 1, rows: 1 }, expected: 1 },
  ])("computes $expected for $code.digits", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });

  it("never wraps a vertical run across the band's own border rules", () => {
    // A south arm at row 0 and another at row 2, with a bare row 1 between
    // them. Vertical runs do not wrap the way east arms do, so the longest
    // run is the lone edge from row 0 to row 1.
    const context = contextService.create({
      columns: 1,
      digits: "404",
      repeats: 1,
      rows: 3,
    });

    expect(service.compute(context)).toBe(1);
  });
});
