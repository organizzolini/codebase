import { createMock } from "@golevelup/ts-vitest";
import { AIMessageChunk, HumanMessage } from "@langchain/core/messages";
import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  INFERENCE_MAXIMUM_ATTEMPTS,
  INFERENCE_TIER_TEMPERATURES,
  INFERENCE_TIMEOUT_MILLISECONDS,
  inferenceEnvironmentSchema,
} from "./inference.constants";
import { InferenceService } from "./inference.service";

import type { InferenceTier } from "./inference.types";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { BaseMessage } from "@langchain/core/messages";
import type { Runnable } from "@langchain/core/runnables";
import type { ChatOpenRouter } from "@langchain/openrouter";

type StructuredRunnable = Runnable<
  BaseLanguageModelInput,
  { parsed: null | Record<string, unknown>; raw: BaseMessage }
>;

const stub = vi.hoisted(() => ({
  constructed: [] as unknown[],
  model: undefined as DeepMocked<ChatOpenRouter> | undefined,
}));

// A stand-in for the real chat model: it records how it was built and hands
// every call to the deep mock the test stages.
vi.mock("@langchain/openrouter", () => ({
  ChatOpenRouter: class {
    constructor(fields: unknown) {
      stub.constructed.push(fields);
    }

    async invoke(
      input: BaseLanguageModelInput,
      options?: { signal?: AbortSignal },
    ): Promise<unknown> {
      return stub.model?.invoke(input, options);
    }

    withStructuredOutput(
      schema: Record<string, unknown>,
      options: { includeRaw: true },
    ): unknown {
      return stub.model?.withStructuredOutput(schema, options);
    }
  },
}));

// 🧪 Fixtures

const environment: Record<string, string> = {
  OPENROUTER_API_KEY: "test-key",
  OPENROUTER_MODEL: "test/model",
};

const moduleOptions = {
  providers: [
    {
      provide: ConfigService,
      useValue: {
        getOrThrow: (key: string) => environment[key],
      },
    },
  ],
};

const unavailable = Object.assign(new Error("down"), { status: 503 });

function messageWithUsage(content: string): AIMessageChunk {
  return Object.assign(new AIMessageChunk(content), {
    usage_metadata: { input_tokens: 11, output_tokens: 7, total_tokens: 18 },
  });
}

// 🧪 Tests

describe(InferenceService, () => {
  let service: InferenceService;
  let model: DeepMocked<ChatOpenRouter>;
  let structured: DeepMocked<StructuredRunnable>;

  beforeEach(async () => {
    vi.useFakeTimers();
    model = createMock<ChatOpenRouter>();
    structured = createMock<StructuredRunnable>();
    model.withStructuredOutput.mockReturnValue(structured);
    stub.model = model;
    stub.constructed.length = 0;
    ({ instance: service } = await buildTestingModule(
      InferenceService,
      moduleOptions,
    ));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe("tiers", () => {
    it.each(
      Object.entries(INFERENCE_TIER_TEMPERATURES) as [InferenceTier, number][],
    )("samples the %s tier at temperature %s", async (tier, temperature) => {
      expect.hasAssertions();

      model.invoke.mockResolvedValue(messageWithUsage("ok"));
      await service.generate(tier, "prompt");

      expect(stub.constructed).toStrictEqual([
        {
          apiKey: "test-key",
          maxRetries: 0,
          model: "test/model",
          temperature,
        },
      ]);
    });

    it("pins the four temperatures", () => {
      expect(INFERENCE_TIER_TEMPERATURES).toStrictEqual({
        analytical: 0.12,
        creative: 0.48,
        generative: 0.24,
        validator: 0.06,
      });
    });

    it("builds one model per tier", async () => {
      expect.hasAssertions();

      model.invoke.mockResolvedValue(messageWithUsage("ok"));
      await service.generate("creative", "first");
      await service.generate("creative", "second");

      expect(stub.constructed).toHaveLength(1);
    });
  });

  describe("generate", () => {
    it("returns the text with its token usage", async () => {
      expect.hasAssertions();

      model.invoke.mockResolvedValue(messageWithUsage("hello"));

      await expect(
        service.generate("generative", "prompt"),
      ).resolves.toStrictEqual({
        output: "hello",
        usage: { inputTokens: 11, outputTokens: 7, totalTokens: 18 },
      });
    });

    it("reports zero usage when the provider sends none", async () => {
      expect.hasAssertions();

      model.invoke.mockResolvedValue(new AIMessageChunk("bare"));

      await expect(
        service.generate("generative", "prompt"),
      ).resolves.toStrictEqual({
        output: "bare",
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      });
    });
  });

  describe("generateStructured", () => {
    const schema = z.object({ valid: z.boolean() });

    it("returns the parsed output with its token usage", async () => {
      expect.hasAssertions();

      structured.invoke.mockResolvedValue({
        parsed: { valid: true },
        raw: messageWithUsage("{}"),
      });

      await expect(
        service.generateStructured("validator", schema, { input: "prompt" }),
      ).resolves.toStrictEqual({
        output: { valid: true },
        usage: { inputTokens: 11, outputTokens: 7, totalTokens: 18 },
      });
      expect(model.withStructuredOutput).toHaveBeenCalledWith(schema, {
        includeRaw: true,
      });
    });

    it("reports zero usage when the raw response is not an AI message", async () => {
      expect.hasAssertions();

      structured.invoke.mockResolvedValue({
        parsed: { valid: true },
        raw: new HumanMessage("echo"),
      });

      await expect(
        service.generateStructured("validator", schema, { input: "prompt" }),
      ).resolves.toStrictEqual({
        output: { valid: true },
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      });
    });

    it("treats an unparsable response as a failed attempt", async () => {
      expect.hasAssertions();

      structured.invoke
        .mockResolvedValueOnce({ parsed: null, raw: messageWithUsage("nope") })
        .mockResolvedValueOnce({
          parsed: { valid: false },
          raw: messageWithUsage("{}"),
        });
      const pending = service.generateStructured("validator", schema, {
        input: "prompt",
      });
      await vi.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toMatchObject({
        output: { valid: false },
      });
      expect(structured.invoke).toHaveBeenCalledTimes(2);
    });
  });

  describe("retries", () => {
    it("waits one, two, four, eight, then ten seconds across six attempts", async () => {
      expect.hasAssertions();

      model.invoke.mockRejectedValue(unavailable);
      const pending = service.generate("generative", "prompt");
      const failure = pending.catch((error: unknown) => error);

      for (const [index, delay] of [1000, 2000, 4000, 8000, 10_000].entries()) {
        await vi.advanceTimersByTimeAsync(delay - 1);

        expect(model.invoke).toHaveBeenCalledTimes(index + 1);

        await vi.advanceTimersByTimeAsync(1);
      }

      await expect(failure).resolves.toBe(unavailable);
      expect(model.invoke).toHaveBeenCalledTimes(INFERENCE_MAXIMUM_ATTEMPTS);
    });

    it("aborts a stalled request after the timeout and retries it", async () => {
      expect.hasAssertions();

      const controller = new AbortController();
      const timeout = vi
        .spyOn(AbortSignal, "timeout")
        .mockReturnValueOnce(controller.signal);

      model.invoke
        .mockImplementationOnce(
          async (_input, options) =>
            new Promise((_resolve, reject) => {
              options?.signal?.addEventListener("abort", () => {
                try {
                  options.signal?.throwIfAborted();
                } catch (error: unknown) {
                  reject(
                    error instanceof Error ? error : new Error(String(error)),
                  );
                }
              });
            }),
        )
        .mockResolvedValueOnce(messageWithUsage("recovered"));
      const pending = service.generate("generative", "prompt");

      controller.abort(
        new DOMException("The operation timed out.", "TimeoutError"),
      );
      await vi.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toMatchObject({ output: "recovered" });
      expect(timeout).toHaveBeenCalledWith(INFERENCE_TIMEOUT_MILLISECONDS);
      expect(model.invoke).toHaveBeenCalledTimes(2);
    });

    it("gives every structured attempt its own timeout signal", async () => {
      expect.hasAssertions();

      structured.invoke.mockResolvedValue({
        parsed: { value: 1 },
        raw: messageWithUsage("raw"),
      });
      await service.generateStructured(
        "validator",
        z.object({ value: z.number() }),
        { input: "prompt" },
      );

      expect(structured.invoke).toHaveBeenCalledWith("prompt", {
        signal: expect.any(AbortSignal),
      });
    });

    it("does not retry once the caller's signal has aborted", async () => {
      expect.hasAssertions();

      const controller = new AbortController();
      controller.abort(new Error("run failed"));
      model.invoke.mockRejectedValue(unavailable);

      await expect(
        service.generate("generative", "prompt", controller.signal),
      ).rejects.toThrow("run failed");
      expect(model.invoke).toHaveBeenCalledTimes(1);
    });

    it("ends the retry delay when the caller's signal aborts during it", async () => {
      expect.hasAssertions();

      const controller = new AbortController();
      model.invoke.mockRejectedValue(unavailable);
      const failure = service
        .generate("generative", "prompt", controller.signal)
        .catch((error: unknown) => error);

      await vi.advanceTimersByTimeAsync(0);
      controller.abort(new Error("run failed"));

      await expect(failure).resolves.toMatchObject({ message: "run failed" });
      expect(model.invoke).toHaveBeenCalledTimes(1);
    });

    it("passes the caller's abort on to a structured call", async () => {
      expect.hasAssertions();

      const controller = new AbortController();
      structured.invoke.mockResolvedValue({
        parsed: { value: 1 },
        raw: messageWithUsage("raw"),
      });
      await service.generateStructured(
        "validator",
        z.object({ value: z.number() }),
        { input: "prompt", signal: controller.signal },
      );
      const options = structured.invoke.mock.calls[0]?.[1];
      controller.abort();

      expect(options?.signal?.aborted).toBe(true);
    });

    it("stops retrying after a success", async () => {
      expect.hasAssertions();

      model.invoke
        .mockRejectedValueOnce(unavailable)
        .mockResolvedValueOnce(messageWithUsage("fine"));
      const pending = service.generate("generative", "prompt");
      await vi.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toMatchObject({ output: "fine" });
      expect(model.invoke).toHaveBeenCalledTimes(2);
    });

    it("wraps a thrown non-error value", async () => {
      expect.hasAssertions();

      model.invoke.mockRejectedValue("plain string");

      await expect(service.generate("generative", "prompt")).rejects.toThrow(
        "plain string",
      );
      expect(model.invoke).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["a 429", Object.assign(new Error("rate"), { status: 429 })],
      ["a 503", Object.assign(new Error("busy"), { statusCode: 503 })],
      [
        "a nested response 500",
        Object.assign(new Error("oops"), { response: { status: 500 } }),
      ],
      [
        "a connection reset",
        Object.assign(new Error("x"), { code: "ECONNRESET" }),
      ],
      [
        "a timeout name",
        Object.assign(new Error("x"), { name: "TimeoutError" }),
      ],
      ["a fetch failure", new TypeError("fetch failed")],
      ["a wrapped cause", new Error("x", { cause: { status: 502 } })],
    ])("retries %s", async (_label, failure) => {
      expect.hasAssertions();

      model.invoke
        .mockRejectedValueOnce(failure)
        .mockResolvedValueOnce(messageWithUsage("fine"));
      const pending = service.generate("generative", "prompt");
      await vi.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toMatchObject({ output: "fine" });
      expect(model.invoke).toHaveBeenCalledTimes(2);
    });

    it.each([
      ["a 400", Object.assign(new Error("bad"), { status: 400 })],
      ["a 401", Object.assign(new Error("key"), { status: 401 })],
      ["a 402", Object.assign(new Error("credit"), { statusCode: 402 })],
      ["a 403", Object.assign(new Error("no"), { response: { status: 403 } })],
      ["a 404", Object.assign(new Error("gone"), { status: 404 })],
      ["a plain error", new Error("boom")],
    ])("fails at once on %s", async (_label, failure) => {
      expect.hasAssertions();

      model.invoke.mockRejectedValue(failure);

      await expect(service.generate("generative", "prompt")).rejects.toBe(
        failure,
      );
      expect(model.invoke).toHaveBeenCalledTimes(1);
    });

    it("retries blank text as a miss", async () => {
      expect.hasAssertions();

      model.invoke
        .mockResolvedValueOnce(messageWithUsage("  \n "))
        .mockResolvedValueOnce(messageWithUsage("real"));
      const pending = service.generate("generative", "prompt");
      await vi.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toStrictEqual({
        output: "real",
        usage: { inputTokens: 22, outputTokens: 14, totalTokens: 36 },
      });
    });

    it("totals the usage of schema misses with the successful attempt", async () => {
      expect.hasAssertions();

      const schema = z.object({ valid: z.boolean() });
      structured.invoke
        .mockResolvedValueOnce({ parsed: null, raw: messageWithUsage("a") })
        .mockResolvedValueOnce({ parsed: null, raw: messageWithUsage("b") })
        .mockResolvedValueOnce({
          parsed: { valid: true },
          raw: messageWithUsage("{}"),
        });
      const pending = service.generateStructured("validator", schema, {
        input: "prompt",
      });
      await vi.advanceTimersByTimeAsync(3000);

      await expect(pending).resolves.toStrictEqual({
        output: { valid: true },
        usage: { inputTokens: 33, outputTokens: 21, totalTokens: 54 },
      });
    });
  });

  describe("environment", () => {
    it("accepts a key and a model", () => {
      expect(
        inferenceEnvironmentSchema.parse({
          OPENROUTER_API_KEY: "key",
          OPENROUTER_MODEL: "vendor/model",
        }),
      ).toStrictEqual({
        OPENROUTER_API_KEY: "key",
        OPENROUTER_MODEL: "vendor/model",
      });
    });

    it.each(["OPENROUTER_API_KEY", "OPENROUTER_MODEL"])(
      "rejects a missing %s",
      (name) => {
        const { [name]: _omitted, ...rest } = environment;

        expect(() => inferenceEnvironmentSchema.parse(rest)).toThrow(name);
      },
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      InferenceService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(InferenceService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(InferenceService, moduleOptions);
  });
});
