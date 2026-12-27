import { createRequire } from "node:module";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { STAND_IN } from "./inert-factories.constants";
import { InertFactoriesService } from "./inert-factories.service";

/** What waits on an import. */
type Waiting = Set<(standIn: unknown) => void>;

describe(InertFactoriesService, () => {
  let service: InertFactoriesService;

  beforeEach(async () => {
    ({ instance: service } = await buildTestingModule(InertFactoriesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InertFactoriesService, {
      mocks: [],
    });

    expect(instance).toBeInstanceOf(InertFactoriesService);
  });

  /** Replaces the factory of a NestJS whose source is given. */
  function replace(source: string, specifier = "@nestjs/core"): string {
    const root = createTemporaryDirectory("codependix-factories");
    writeFileTree(root, { "index.js": source, "package.json": "{}" });
    const fileName = path.join(root, "index.js");
    service.replace(specifier, fileName);
    // Twice, as every importer asks for it.
    service.replace(specifier, fileName);

    return fileName;
  }

  /** What calling `create` gives, during an import or not. */
  function create(fileName: string, waiting?: Waiting): unknown {
    const { NestFactory } = createRequire(fileName)(fileName) as {
      NestFactory: { create: () => unknown };
    };

    return waiting === undefined
      ? NestFactory.create()
      : service.run({ waiting }, async () => {
          const created = await NestFactory.create();

          return created;
        });
  }

  it("lets a start go on with a stand-in only while its import is unfinished", async () => {
    expect.hasAssertions();

    const fileName = replace(
      "exports.NestFactory = { create: () => 'started' };",
    );
    const waiting: Waiting = new Set();
    const settled = vi.fn<(value: unknown) => void>();

    void Promise.resolve(create(fileName, waiting)).then(settled);
    waiting.clear();
    await setTimeout(150);

    expect(settled).not.toHaveBeenCalled();

    void Promise.resolve(create(fileName, waiting)).then(settled);
    await setTimeout(150);

    expect(settled).toHaveBeenCalledExactlyOnceWith(STAND_IN);
    expect(create(fileName)).toBe("started");
  });

  it("leaves another package, and one whose factory is not there, alone", async () => {
    const other = replace(
      "exports.NestFactory = { create: () => 'started' };",
      "./core",
    );

    await expect(create(other, new Set())).resolves.toBe("started");
    expect(() => replace("exports.Other = 1;")).not.toThrow();
  });
});
