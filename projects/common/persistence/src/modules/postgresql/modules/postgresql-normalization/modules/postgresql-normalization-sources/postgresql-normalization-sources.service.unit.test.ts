import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { PostgresqlNormalizationSourcesService } from "./postgresql-normalization-sources.service";

import type {
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";
import type { DataSource } from "typeorm";

const SOURCE: PostgresNormalizationSourcePlan = {
  sourceUri: "postgresql://user:secret@localhost:1/fixture",
};

describe(PostgresqlNormalizationSourcesService, () => {
  const destroy = vi.fn<() => Promise<void>>();
  const initialize = vi.fn<() => Promise<DataSource>>();
  let service: PostgresqlNormalizationSourcesService;

  /** The sources that are opened, as the reader gets them. */
  const open = async (): Promise<PostgresNormalizationSources> =>
    service.read(SOURCE, async (sources) => {
      await Promise.resolve();

      return sources;
    });

  beforeEach(async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      { providers: [PostgresqlCredentialsService] },
    );
    service = instance;
    destroy.mockReset().mockResolvedValue();
    initialize.mockReset().mockResolvedValue(createMock<DataSource>());
    vi.spyOn(
      PostgresqlCredentialsService.prototype,
      "dataSource",
    ).mockReturnValue(
      createMock<DataSource>({ destroy, initialize, isInitialized: true }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      {
        providers: [PostgresqlCredentialsService],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationSourcesService);
  });

  it("reads the schema and the rows of a URI's database, and disconnects", async () => {
    const sources = await open();

    expect(sources.schema).toBe(sources.rows);
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("gives what the reader returns, before which nothing closes", async () => {
    const closed = await service.read(SOURCE, async () => {
      await Promise.resolve();

      return destroy.mock.calls.length;
    });

    expect(closed).toBe(0);
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("closes what it opened when the reader fails, and masks the password", async () => {
    await expect(
      service.read(SOURCE, async () => {
        await Promise.resolve();

        throw new Error("lost secret");
      }),
    ).rejects.toThrow("lost ****");
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it.each([
    [new TypeError("refused secret"), "refused ****"],
    ["lost secret", "lost ****"],
    [
      Object.assign(
        new AggregateError(
          [new Error("no secret at ::1"), new Error("none at 127.0.0.1")],
          "refused",
        ),
        { message: "" },
      ),
      "no **** at ::1; none at 127.0.0.1",
    ],
  ])(
    "masks the password when connecting fails with %s",
    async (error, message) => {
      initialize.mockRejectedValue(error);

      await expect(open()).rejects.toThrow(
        expect.objectContaining({ message }),
      );
    },
  );

  it("masks the password in a stack, and drops what the driver attached", async () => {
    initialize.mockRejectedValue(
      Object.assign(new TypeError("refused secret"), { parameters: ["zqx"] }),
    );

    const error = await open().catch((error_: unknown) => error_);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toHaveProperty("parameters");
    expect(error instanceof Error && error.stack).toMatch(
      /^TypeError: refused \*{4}\n/u,
    );
  });
});
