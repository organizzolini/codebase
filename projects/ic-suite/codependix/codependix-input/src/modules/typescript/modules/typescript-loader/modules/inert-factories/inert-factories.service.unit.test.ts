import { createRequire } from "node:module";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

  afterEach(() => {
    vi.restoreAllMocks();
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
      : service.run(
          { onRejection: vi.fn<(reason: unknown) => void>(), waiting },
          async () => {
            const created = await NestFactory.create();

            return created;
          },
        );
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

  it("replaces the copies a folder finds before anything imports them", async () => {
    const root = createTemporaryDirectory("codependix-factories");
    writeFileTree(root, {
      "node_modules/@nestjs/core/index.js":
        "exports.NestFactory = { create: () => 'started' };",
      "node_modules/@nestjs/core/package.json": '{ "name": "@nestjs/core" }',
      "node_modules/nest-commander/index.js": "throw new Error('broken');",
      "node_modules/nest-commander/package.json":
        '{ "name": "nest-commander" }',
    });

    await service.prepare(root);
    await service.prepare(createTemporaryDirectory("codependix-factories"));
    const fileName = path.join(root, "node_modules/@nestjs/core/index.js");

    expect(create(fileName)).toBe("started");
    await expect(create(fileName, new Set())).resolves.toBe(STAND_IN);
  });

  it("tells of every rejection of an import, however late, and no other", async () => {
    const onRejection = vi.fn<(reason: unknown) => void>();
    const listenerCount = vi.spyOn(process, "listenerCount");
    const late = new Error("late");

    const fail = async (): Promise<void> => {
      await setTimeout(20);
      throw late;
    };

    await service.run({ onRejection, waiting: new Set() }, async () => {
      void fail();
      await Promise.resolve();
    });
    await setTimeout(50);

    expect(onRejection).toHaveBeenCalledExactlyOnceWith(late);

    const listener = process.listeners("unhandledRejection").at(-1);

    expect(() => listener?.(late, Promise.resolve())).not.toThrow();

    listenerCount.mockReturnValue(1);

    expect(() => listener?.(late, Promise.resolve())).toThrow(late);
    expect(() => listener?.("late", Promise.resolve())).toThrow("late");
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
