import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedRows,
  createSeedTrees,
} from "../../../testing/metric-catalog";

import { MeasuresService } from "./measures.service";

const findMeasures = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findMetrics = vi.fn<(options: unknown) => Promise<unknown[]>>();
const findTrees = vi.fn<() => Promise<unknown[]>>();

/** Answers each of the three reads with the seeded rows. */
function answerSeed(): void {
  const rows = createSeedRows();

  findMeasures.mockResolvedValue(rows.measures);
  findMetrics.mockResolvedValue(rows.metrics);
  findTrees.mockResolvedValue(createSeedTrees());
}

describe(MeasuresService, () => {
  let service: MeasuresService;

  beforeEach(async () => {
    findMeasures.mockReset();
    findMetrics.mockReset();
    findTrees.mockReset();
    answerSeed();
    ({ instance: service } = await buildTestingModule(MeasuresService, {
      providers: [
        {
          provide: getRepositoryToken(Measure),
          useValue: { find: findMeasures },
        },
        {
          provide: getRepositoryToken(Metric),
          useValue: { find: findMetrics },
        },
        {
          provide: getRepositoryToken(MetricExpression),
          useValue: { findTrees },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasuresService, {
      providers: [
        { provide: getRepositoryToken(Measure), useValue: {} },
        { provide: getRepositoryToken(Metric), useValue: {} },
        { provide: getRepositoryToken(MetricExpression), useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MeasuresService);
  });

  it("loads the catalog once and keeps it", async () => {
    expect.hasAssertions();

    const first = await service.getCatalog();
    const second = await service.getCatalog();

    expect(second).toBe(first);
    expect(first.metrics.size).toBe(18);
    expect(findMeasures).toHaveBeenCalledTimes(1);
    expect(findMeasures).toHaveBeenCalledWith({ order: { slug: "ASC" } });
  });

  it("reads the tables again after a reload", async () => {
    expect.hasAssertions();

    await service.getCatalog();
    service.reload();
    await service.getCatalog();

    expect(findTrees).toHaveBeenCalledTimes(2);
  });

  it("tries again after a load that failed", async () => {
    expect.hasAssertions();

    findMeasures.mockRejectedValueOnce(new Error("no connection"));

    await expect(service.getCatalog()).rejects.toThrow("no connection");

    answerSeed();

    await expect(service.getCatalog()).resolves.toHaveProperty("metrics");
  });

  it("describes the catalog for the GraphQL query", async () => {
    expect.hasAssertions();

    const described = await service.describe();

    expect(described.metrics).toHaveLength(18);
    expect(described.measures).toHaveLength(18);
  });
});
