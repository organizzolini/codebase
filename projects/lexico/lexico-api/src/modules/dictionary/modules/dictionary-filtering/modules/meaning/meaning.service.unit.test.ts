import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DailyQuotaExhaustedError,
  InferenceService,
} from "@codebase/inference";
import {
  EMBEDDING_DIMENSIONS,
  QueryEmbedding,
  type Repository,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import { QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MacronsService } from "../../../macrons/macrons.service";

import { MeaningService } from "./meaning.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

const UNAVAILABLE = {
  extensions: { code: "MEANING_UNAVAILABLE" },
  message: "Search by meaning is not available right now.",
};

describe(MeaningService, () => {
  let service: MeaningService;
  let inference: DeepMocked<InferenceService>;
  let logger: DeepMocked<LoggerService>;
  let repository: DeepMocked<Repository<QueryEmbedding>>;

  /** An answer of one vector of the width for each text. */
  function answering(width: number): void {
    const answer: InferenceService["embedOnce"] = async (model, texts) =>
      await Promise.resolve({
        output: {
          model,
          vectors: texts.map((text) =>
            Array.from({ length: width }, () => text.length),
          ),
        },
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      });
    inference.embedOnce.mockImplementation(answer);
  }

  beforeEach(async () => {
    inference = createMock<InferenceService>();
    logger = createMock<LoggerService>();
    repository = createMock<Repository<QueryEmbedding>>();
    repository.find.mockResolvedValue([]);
    answering(EMBEDDING_DIMENSIONS);
    ({ instance: service } = await buildTestingModule(MeaningService, {
      providers: [
        MacronsService,
        { provide: InferenceService, useValue: inference },
        { provide: LoggerService, useValue: logger },
        {
          provide: ConfigService,
          useValue: new ConfigService({ OPENROUTER_EMBEDDING_MODEL: "model" }),
        },
        {
          provide: getRepositoryToken(QueryEmbedding),
          useValue: repository,
        },
      ],
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeaningService, {
      providers: [
        MacronsService,
        { provide: InferenceService, useValue: inference },
        { provide: LoggerService, useValue: logger },
        { provide: ConfigService, useValue: new ConfigService({}) },
        {
          provide: getRepositoryToken(QueryEmbedding),
          useValue: repository,
        },
      ],
    });

    expect(instance).toBeInstanceOf(MeaningService);
  });

  it("reads a condition's wordings, each once, counting the query's", () => {
    const asked = new Set<string>();

    expect(service.wordsOf(asked, ["a  b", "a b", "c"])).toStrictEqual([
      "a b",
      "c",
    ]);

    service.wordsOf(asked, ["c"]);

    expect([...asked]).toStrictEqual(["a b", "c"]);
  });

  it("refuses more wordings than a query may hold", () => {
    const asked = new Set(["1", "2", "3", "4", "5", "6", "7", "8"]);

    expect(() => service.wordsOf(asked, ["9"])).toThrow(
      "A query searches by at most 8 meanings.",
    );
  });

  it("adds one relation a condition, asking for each word once", async () => {
    expect.hasAssertions();

    const binder = new QuerySqlBinder();
    const names = await service.relationsOf(
      [["love", "hatred"], ["love"]],
      binder,
    );

    expect(names).toHaveLength(2);
    expect(names[0]).not.toBe(names[1]);
    expect(binder.expressions).toHaveLength(3);
    expect(
      inference.embedOnce.mock.calls.map(([, words]) => words),
    ).toStrictEqual([["love", "hatred"]]);
  });

  it("asks nothing without a meaning to search", async () => {
    expect.hasAssertions();

    await expect(
      service.relationsOf([], new QuerySqlBinder()),
    ).resolves.toStrictEqual([]);
    expect(repository.find).not.toHaveBeenCalled();
    expect(inference.embedOnce).not.toHaveBeenCalled();
  });

  it("allows the service 10 seconds in all", async () => {
    expect.hasAssertions();

    const timeout = vi.spyOn(AbortSignal, "timeout");

    await service.relationsOf([["love"]], new QuerySqlBinder());

    expect(timeout).toHaveBeenCalledWith(10_000);
    expect(inference.embedOnce.mock.calls[0]?.[2]).toStrictEqual({
      dimensions: EMBEDDING_DIMENSIONS,
      signal: timeout.mock.results[0]?.value,
    });
  });

  it.each<[string, Error]>([
    ["the day's allowance is spent", new DailyQuotaExhaustedError(1000)],
    ["the wait timed out", new DOMException("late", "TimeoutError")],
    ["the service is down", new Error("503: secret provider words")],
  ])("is unavailable when %s, logging the cause", async (_, error) => {
    expect.hasAssertions();

    inference.embedOnce.mockRejectedValue(error);

    await expect(
      service.relationsOf([["love"]], new QuerySqlBinder()),
    ).rejects.toMatchObject(UNAVAILABLE);
    expect(logger.error).toHaveBeenCalledWith(expect.any(String), error.stack, {
      model: "model",
      reason: error.message,
    });
  });

  it("is unavailable when what is thrown is not an error, logging it", async () => {
    expect.hasAssertions();

    inference.embedOnce.mockRejectedValue("socket closed");

    await expect(
      service.relationsOf([["love"]], new QuerySqlBinder()),
    ).rejects.toMatchObject(UNAVAILABLE);
    expect(logger.error).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      { model: "model", reason: "socket closed" },
    );
  });

  it("is unavailable, saving nothing, when the vectors are of another width", async () => {
    expect.hasAssertions();

    answering(3);

    await expect(
      service.relationsOf([["love"]], new QuerySqlBinder()),
    ).rejects.toMatchObject(UNAVAILABLE);
    expect(repository.createQueryBuilder).not.toHaveBeenCalled();
  });
});
