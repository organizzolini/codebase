import { describe, expect, it } from "vitest";

import { CodeService, DrawingService } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeandersService } from "./meanders.service";

describe(MeandersService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersService, {
      mocks: [CodeService, DrawingService],
    });

    expect(instance).toBeInstanceOf(MeandersService);
  });

  it("draws a meander by rendering its parsed Code", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [CodeService, DrawingService],
    });
    const parsed = { columns: 2, digits: "01", repeats: 1, rows: 1 };
    mock(CodeService).parse.mockReturnValue(parsed);
    mock(DrawingService).render.mockReturnValue("<svg/>");

    expect(
      instance.draw({
        attributes: [],
        code: "01",
        columns: 2,
        id: "i",
        isHardcoded: true,
        lattice: "0",
        repeats: 1,
        rows: 1,
        symmetricalCodes: [],
      }),
    ).toBe("<svg/>");
    expect(mock(CodeService).parse).toHaveBeenCalledWith("01", 1, 2);
    expect(mock(DrawingService).render).toHaveBeenCalledWith(parsed);
  });

  it("draws the tile repeated as many times as asked, and refuses a count out of range", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(MeandersService, {
      mocks: [CodeService, DrawingService],
    });
    const parsed = { columns: 2, digits: "01", repeats: 1, rows: 1 };
    mock(CodeService).parse.mockReturnValue(parsed);
    mock(DrawingService).render.mockReturnValue("<svg/>");
    const meander = {
      attributes: [],
      code: "01",
      columns: 2,
      id: "i",
      isHardcoded: true,
      lattice: "0",
      repeats: 1,
      rows: 1,
      symmetricalCodes: [],
    };

    instance.draw(meander, 6);

    expect(mock(DrawingService).render).toHaveBeenCalledWith({
      ...parsed,
      repeats: 6,
    });
    expect(() => instance.draw(meander, 0)).toThrow(/from 1 to 24/u);
    expect(() => instance.draw(meander, 25)).toThrow(/from 1 to 24/u);
    expect(() => instance.draw(meander, 1.5)).toThrow(/from 1 to 24/u);
  });
});
