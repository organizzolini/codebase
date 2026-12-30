import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { buildSchema, parse, validate } from "graphql";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import { singleScanRule } from "./meanderaw-api.constants";

import type * as ObservabilityModule from "@codebase/observability";
import type { INestApplication } from "@nestjs/common";

const setContextMock = vi.fn<(context: string) => void>();
const logMock = vi.fn<(message: string) => void>();
const loggerConstructorMock = vi.fn<() => void>();

const signalReadyMock = vi.fn<() => void>();
const registerShutdownHandlerMock =
  vi.fn<(handler: () => Promise<void>) => void>();
const createLightshipMock = vi
  .fn<
    (configuration?: { port: number }) => Promise<{
      registerShutdownHandler: typeof registerShutdownHandlerMock;
      signalReady: typeof signalReadyMock;
    }>
  >()
  .mockResolvedValue({
    registerShutdownHandler: registerShutdownHandlerMock,
    signalReady: signalReadyMock,
  });

vi.mock("lightship", () => ({
  createLightship: async (configuration?: { port: number }) =>
    createLightshipMock(configuration),
}));

vi.mock("./meanderaw-api.module", () => ({
  MeanderawApiModule: function MeanderawApiModule() {
    return undefined;
  },
}));

vi.mock("@codebase/observability", async (importOriginal) => ({
  ...(await importOriginal<typeof ObservabilityModule>()),
  LoggerService: class MockLoggerService {
    public constructor() {
      loggerConstructorMock();
    }

    public log = logMock;
    public setContext = setContextMock;
  },
}));

describe("meanderaw api bootstrap suite", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bootstraps nest application with default port and signals lightship ready", async () => {
    expect.hasAssertions();

    const closeMock = vi.fn<() => Promise<void>>().mockResolvedValue();
    const listenMock = vi
      .fn<() => Promise<INestApplication>>()
      .mockResolvedValue(undefined as unknown as INestApplication);
    const enableCorsMock = vi.fn<(options: unknown) => void>();
    const mockApp = createMock<INestApplication>({
      close: closeMock,
      enableCors: enableCorsMock,
      listen: listenMock,
    });
    const createSpy = vi
      .spyOn(NestFactory, "create")
      .mockResolvedValue(mockApp);

    await import("./meanderaw-api");

    await vi.waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    expect(createSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ bufferLogs: true }),
    );
    expect(createLightshipMock).toHaveBeenCalledWith({ port: 9000 });
    expect(loggerConstructorMock).toHaveBeenCalledTimes(1);
    expect(setContextMock).toHaveBeenCalledWith("NestApplication");
    expect(enableCorsMock).toHaveBeenCalledWith({ origin: "*" });
    expect(listenMock).toHaveBeenCalledWith(8367);
    expect(signalReadyMock).toHaveBeenCalledTimes(1);
    expect(registerShutdownHandlerMock).toHaveBeenCalledTimes(1);

    const shutdownHandler = registerShutdownHandlerMock.mock.calls[0]?.[0];

    expect(shutdownHandler).toBeDefined();

    await shutdownHandler?.();

    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it("bootstraps nest application with custom MEANDERAW_API_PORT and MEANDERAW_API_LIGHTSHIP_PORT", async () => {
    expect.hasAssertions();

    overrideEnvironment({
      MEANDERAW_API_CORS_ORIGINS:
        "http://localhost:2161, http://127.0.0.1:2161",
      MEANDERAW_API_LIGHTSHIP_PORT: "9005",
      MEANDERAW_API_PORT: "9999",
    });
    const enableCorsMock = vi.fn<(options: unknown) => void>();
    const listenMock = vi
      .fn<() => Promise<INestApplication>>()
      .mockResolvedValue(undefined as unknown as INestApplication);
    const mockApp = createMock<INestApplication>({
      enableCors: enableCorsMock,
      listen: listenMock,
    });
    const createSpy = vi
      .spyOn(NestFactory, "create")
      .mockResolvedValue(mockApp);

    await import("./meanderaw-api");

    await vi.waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    expect(createLightshipMock).toHaveBeenCalledWith({ port: 9005 });
    expect(listenMock).toHaveBeenCalledWith(9999);
    expect(enableCorsMock).toHaveBeenCalledWith({
      origin: ["http://localhost:2161", "http://127.0.0.1:2161"],
    });
  });

  const SCHEMA = buildSchema(
    "type Query { meanders(page: Int): Int meandersByPath: Int attributes: Int other: Int }",
  );

  /** What the rule says of a document. */
  const problems = (document: string): string[] =>
    validate(SCHEMA, parse(document), [singleScanRule]).map(
      ({ message }) => message,
    );

  describe(singleScanRule, () => {
    it.each<[string, string]>([
      ["one of each", "{ meanders attributes other }"],
      [
        "one repeated, which runs once",
        "{ meanders meanders ...F } fragment F on Query { meanders }",
      ],
      ["any number of cheap fields", "{ a: other b: other }"],
      [
        "one in each of two operations",
        "query A { meanders } query B { meanders }",
      ],
    ])("allows %s", (_case, document) => {
      expect(problems(document)).toStrictEqual([]);
    });

    it.each<[string, string, string]>([
      ["two aliases", "{ a: meanders b: meanders }", "meanders"],
      [
        "two aliases of paths",
        "{ a: meandersByPath b: meandersByPath }",
        "meandersByPath",
      ],
      [
        "an alias beside the field",
        "{ attributes b: attributes }",
        "attributes",
      ],
      [
        "an inline fragment",
        "{ meanders ... on Query { b: meanders } }",
        "meanders",
      ],
      [
        "nested fragments",
        "{ ...F } fragment F on Query { a: meanders ...G } fragment G on Query { b: meanders }",
        "meanders",
      ],
      [
        "different arguments",
        "query { a: meanders(page: 1) b: meanders(page: 2) }",
        "meanders",
      ],
    ])("refuses %s", (_case, document, field) => {
      expect(problems(document)).toStrictEqual([
        `One operation may ask for ${field} once. Send each in an operation of its own.`,
      ]);
    });
  });
});
