import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerService } from "./checkpointer.service";

const moduleOptions = {
  providers: [
    { provide: CHECKPOINTER_OPTIONS, useValue: { project: "unreachable" } },
    {
      provide: ConfigService,
      useValue: {
        get: (key: string): string | undefined =>
          key === "UNREACHABLE_POSTGRES_PORT" ? "1" : undefined,
      },
    },
  ],
};

describe(CheckpointerService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(CheckpointerService);
  });

  it("closes nothing when nothing was opened", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.onModuleDestroy()).resolves.toBeUndefined();
  });

  it("lets a failed setup through, closes it, and tries again on the next call", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.saver()).rejects.toThrow(Error);
    await expect(instance.saver()).rejects.toThrow(Error);
  });

  it("fails a query when the database cannot be reached", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CheckpointerService,
      moduleOptions,
    );

    await expect(instance.query("SELECT 1", [])).rejects.toThrow(Error);

    await instance.onModuleDestroy();
  });

  it("names the module to import when it was given no options", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CheckpointerService, {
      providers: [
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    });

    expect(() => instance.connection()).toThrow(
      "import CheckpointerModule.forRoot({ project })",
    );
  });
});
