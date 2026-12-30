import { DataSource } from "typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AnalyticalIngestService } from "../../analytical-ingest.service";

import { AnalyticalAnswersService } from "./analytical-answers.service";

const dataSource = new DataSource({ type: "postgres" });
/** The snapshot the copies are at. */
const readSnapshot = vi.fn<() => Promise<string>>();
/** What is kept. */
const build = vi.fn<() => Promise<string>>();
const warn = vi.fn<() => void>();

describe(AnalyticalAnswersService, () => {
  let service: AnalyticalAnswersService;

  const providers = [
    { provide: AnalyticalIngestService, useValue: { readSnapshot } },
    { provide: LoggerService, useValue: { setContext: vi.fn(), warn } },
  ];

  beforeEach(async () => {
    readSnapshot.mockReset().mockResolvedValue("1");
    build.mockReset().mockResolvedValue("answer");
    warn.mockReset();
    ({ instance: service } = await buildTestingModule(
      AnalyticalAnswersService,
      { providers },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AnalyticalAnswersService, {
      providers,
    });

    expect(instance).toBeInstanceOf(AnalyticalAnswersService);
  });

  it("builds again only once the snapshot changes", async () => {
    const read = service.keep(dataSource, build);

    await expect(read()).resolves.toBe("answer");

    await read();

    expect(build).toHaveBeenCalledTimes(1);

    readSnapshot.mockResolvedValue("2");
    await read();

    expect(build).toHaveBeenCalledTimes(2);
  });

  it("reads the snapshot and builds once for callers that arrive together", async () => {
    const read = service.keep(dataSource, build);

    await Promise.all([read(), read(), read()]);

    expect(readSnapshot).toHaveBeenCalledTimes(1);
    expect(build).toHaveBeenCalledTimes(1);
  });

  it("fails everyone waiting on a build that fails, then builds again", async () => {
    build.mockRejectedValueOnce(new Error("no copies"));
    const read = service.keep(dataSource, build);

    const results = await Promise.allSettled([read(), read()]);

    expect(results.map(({ status }) => status)).toStrictEqual([
      "rejected",
      "rejected",
    ]);
    await expect(read()).resolves.toBe("answer");
  });

  it("keeps the second build when the first fails after it", async () => {
    let failFirst: (error: Error) => void = vi.fn();
    build.mockReturnValueOnce(
      new Promise((_, reject) => {
        failFirst = reject;
      }),
    );
    const read = service.keep(dataSource, build);
    const first = read();
    await vi.waitFor(() => {
      expect(build).toHaveBeenCalledTimes(1);
    });
    readSnapshot.mockResolvedValue("2");
    await read();

    failFirst(new Error("no copies"));

    await expect(first).rejects.toThrow("no copies");

    await read();

    expect(build).toHaveBeenCalledTimes(2);
  });

  it("builds every answer as the application starts, for its first reader", async () => {
    const reads = [
      service.keep(dataSource, build),
      service.keep(dataSource, build),
    ];

    service.onApplicationBootstrap();
    await Promise.all(reads.map(async (read) => read()));

    expect(build).toHaveBeenCalledTimes(2);
    expect(warn).not.toHaveBeenCalled();
  });

  it("starts without an answer that fails, and warns of it", async () => {
    build.mockRejectedValueOnce(new Error("no copies"));
    const read = service.keep(dataSource, build);

    service.onApplicationBootstrap();

    await vi.waitFor(() => {
      expect(warn).toHaveBeenCalledWith(expect.any(String), undefined, {
        error: "Error: no copies",
      });
    });
    await expect(read()).resolves.toBe("answer");
  });
});
