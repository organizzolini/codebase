import { createMock } from "@golevelup/ts-vitest";
import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SEQUENCE_CAPS } from "@codebase/enumerrans-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestService } from "./ingest.service";
import { CatalogIngestService } from "./modules/catalog-ingest/catalog-ingest.service";
import { FiltersIngestService } from "./modules/filters-ingest/filters-ingest.service";
import { NumbersIngestService } from "./modules/numbers-ingest/numbers-ingest.service";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { DataSource, EntityManager } from "typeorm";

/** The testing module's mocks and providers. */
const moduleOptions = (
  dataSource: DeepMocked<DataSource>,
): Parameters<typeof buildTestingModule>[1] => ({
  mocks: [CatalogIngestService, FiltersIngestService, NumbersIngestService],
  providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
});

/** A data source whose transaction hands its work the mocked manager. */
const transactionalDataSource = (
  manager = createMock<EntityManager>(),
): DeepMocked<DataSource> => {
  const transaction = vi.fn<
    (work: (entities: EntityManager) => Promise<unknown>) => Promise<unknown>
  >(async (work) => work(manager));

  return Object.assign(createMock<DataSource>(), { transaction });
};

/** Builds the service over the mocked dependencies. */
const build = async (): Promise<{
  built: BuiltTestingModule<IngestService>;
  dataSource: DeepMocked<DataSource>;
}> => {
  const dataSource = transactionalDataSource();
  const built = await buildTestingModule(
    IngestService,
    moduleOptions(dataSource),
  );

  return { built, dataSource };
};

describe(IngestService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngestService,
      moduleOptions(transactionalDataSource()),
    );

    expect(instance).toBeInstanceOf(IngestService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(
      IngestService,
      moduleOptions(transactionalDataSource()),
    );
  });

  it("writes the catalog, numbers and filters in one transaction under the default caps", async () => {
    const { built, dataSource } = await build();

    await built.instance.ingest(12);

    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    expect(built.mock(NumbersIngestService).compute).toHaveBeenCalledWith(
      12,
      DEFAULT_SEQUENCE_CAPS,
    );
  });

  it("analyzes the tables it refilled inside that transaction", async () => {
    const manager = createMock<EntityManager>();
    const dataSource = transactionalDataSource(manager);
    const built = await buildTestingModule(
      IngestService,
      moduleOptions(dataSource),
    );

    await built.instance.ingest(12);

    expect(manager.query).toHaveBeenCalledWith(
      "analyze numbers, number_tags, divisor_edges, aliquot_edges, filters",
    );
  });

  it("passes the caps it is given to the numbers", async () => {
    const { built } = await build();
    const caps = { maxSteps: 2, maxValue: 200n };

    await built.instance.ingest(12, caps);

    expect(built.mock(NumbersIngestService).compute).toHaveBeenCalledWith(
      12,
      caps,
    );
  });
});
