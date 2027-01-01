import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EquationsService } from "./equations.service";
import { EquationTextService } from "./modules/equation-text/equation-text.service";

describe(EquationsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EquationsService, {
      mocks: [EquationTextService],
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        AnalyticalAnswersService,
        AnalyticalIngestService,
      ],
    });

    expect(instance).toBeInstanceOf(EquationsService);
  });

  it("finds the equation written for a slug, reading them all once", async () => {
    expect.hasAssertions();

    const rows = [{ id: "node" }];
    const equation = [{ parts: [{ attribute: null, text: "Rows = 3" }] }];
    const query = vi.fn<() => Promise<unknown>>().mockResolvedValue(rows);
    const { instance, mock } = await buildTestingModule(EquationsService, {
      mocks: [EquationTextService],
      providers: [
        { provide: getDataSourceToken(), useValue: {} },
        {
          provide: AnalyticalIngestService,
          useValue: {
            query,
            readSnapshot: vi.fn<() => Promise<string>>().mockResolvedValue("1"),
          },
        },
        AnalyticalAnswersService,
      ],
    });
    mock(EquationTextService).write.mockReturnValue(
      new Map([["snake", equation]]),
    );

    await expect(instance.findBySlug("snake")).resolves.toBe(equation);
    await expect(instance.findBySlug("dot-count")).resolves.toBeNull();
    expect(mock(EquationTextService).write).toHaveBeenCalledWith(rows);
    expect(query).toHaveBeenCalledTimes(1);
  });
});
