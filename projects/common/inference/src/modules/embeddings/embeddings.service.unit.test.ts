import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { InferenceHttpError } from "../inference/inference.constants";
import { RateLimiterService } from "../rate-limiter/rate-limiter.service";

import { EmbeddingsService } from "./embeddings.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

const MODEL = "nvidia/nemotron-3.5-embed-8b:free";

const responseBody = {
  data: [
    { embedding: [3], index: 2 },
    { embedding: [1], index: 0 },
    { embedding: [2], index: 1 },
  ],
  model: `${MODEL}-20261202`,
  usage: { prompt_tokens: 9, total_tokens: 9 },
};

describe(EmbeddingsService, () => {
  let service: EmbeddingsService;
  let limiter: DeepMocked<RateLimiterService>;
  const fetchStub = vi.fn<typeof fetch>();

  /** The JSON the service last sent. */
  function sentBody(): unknown {
    const body = fetchStub.mock.calls[0]?.[1]?.body;

    return typeof body === "string" ? JSON.parse(body) : undefined;
  }

  beforeEach(async () => {
    vi.stubGlobal("fetch", fetchStub);
    limiter = createMock<RateLimiterService>();
    ({ instance: service } = await buildTestingModule(EmbeddingsService, {
      providers: [
        { provide: RateLimiterService, useValue: limiter },
        { provide: ConfigService, useValue: { getOrThrow: () => "test-key" } },
      ],
    }));
    fetchStub.mockResolvedValue(Response.json(responseBody));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchStub.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbeddingsService, {
      providers: [
        { provide: RateLimiterService, useValue: limiter },
        { provide: ConfigService, useValue: { getOrThrow: () => "test-key" } },
      ],
    });

    expect(instance).toBeInstanceOf(EmbeddingsService);
  });

  it("posts the model, texts and float encoding with the key", async () => {
    expect.hasAssertions();

    await service.request(MODEL, ["a", "b", "c"], {});

    expect(fetchStub.mock.calls[0]?.[0]).toBe(
      "https://openrouter.ai/api/v1/embeddings",
    );
    expect(fetchStub.mock.calls[0]?.[1]).toMatchObject({
      headers: { Authorization: "Bearer test-key" },
      method: "POST",
    });
    expect(sentBody()).toStrictEqual({
      encoding_format: "float",
      input: ["a", "b", "c"],
      model: MODEL,
    });
  });

  it("asks the limiter before each request", async () => {
    expect.hasAssertions();

    await service.request(MODEL, ["a", "b", "c"], {});

    expect(limiter.acquire).toHaveBeenCalledTimes(1);
  });

  it("sends dimensions when given and a preset id unchanged", async () => {
    expect.hasAssertions();

    await service.request("@preset/embed", ["a", "b", "c"], {
      dimensions: 1024,
    });

    expect(sentBody()).toMatchObject({
      dimensions: 1024,
      model: "@preset/embed",
    });
  });

  it("returns vectors in input order, the producing model and usage", async () => {
    expect.hasAssertions();

    await expect(
      service.request(MODEL, ["a", "b", "c"], {}),
    ).resolves.toStrictEqual({
      output: { model: `${MODEL}-20261202`, vectors: [[1], [2], [3]] },
      usage: { inputTokens: 9, outputTokens: 0, totalTokens: 9 },
    });
  });

  it("falls back to the requested model and zero usage when omitted", async () => {
    expect.hasAssertions();

    fetchStub.mockResolvedValue(
      Response.json({ data: [{ embedding: [1], index: 0 }] }),
    );

    await expect(service.request(MODEL, ["a"], {})).resolves.toStrictEqual({
      output: { model: MODEL, vectors: [[1]] },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });
  });

  it("throws the status of a failed response", async () => {
    expect.hasAssertions();

    fetchStub.mockResolvedValue(new Response("no", { status: 401 }));

    await expect(service.request(MODEL, ["a"], {})).rejects.toStrictEqual(
      new InferenceHttpError(401, "Embedding request failed with status 401"),
    );
  });

  it.each([
    ["a malformed body", { data: [{}] }],
    ["a short answer", { data: [] }],
  ])("throws a miss for %s", async (_name, body) => {
    expect.hasAssertions();

    fetchStub.mockResolvedValue(Response.json(body));

    await expect(service.request(MODEL, ["a"], {})).rejects.toThrow(
      "did not match the request",
    );
  });
});
