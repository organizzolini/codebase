import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import { CorsService } from "./modules/cors/cors.service";

import type * as ApiModule from "./enumerrans-api.module";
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

vi.mock("./enumerrans-api.module", () => ({
  EnumerransApiModule: function EnumerransApiModule() {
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

describe("enumerrans api bootstrap suite", () => {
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
      get: vi.fn<() => CorsService>().mockReturnValue(new CorsService()),
      listen: listenMock,
    });
    const createSpy = vi
      .spyOn(NestFactory, "create")
      .mockResolvedValue(mockApp);

    await import("./enumerrans-api");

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
    expect(enableCorsMock).toHaveBeenCalledWith({ origin: [] });
    expect(listenMock).toHaveBeenCalledWith(3000);
    expect(signalReadyMock).toHaveBeenCalledTimes(1);
    expect(registerShutdownHandlerMock).toHaveBeenCalledTimes(1);

    const shutdownHandler = registerShutdownHandlerMock.mock.calls[0]?.[0];

    expect(shutdownHandler).toBeDefined();

    await shutdownHandler?.();

    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it("bootstraps nest application with custom ENUMERRANS_API_PORT and ENUMERRANS_API_LIGHTSHIP_PORT", async () => {
    expect.hasAssertions();

    overrideEnvironment({
      ENUMERRANS_API_CORS_ORIGINS:
        "http://localhost:8967, http://127.0.0.1:8967",
      ENUMERRANS_API_LIGHTSHIP_PORT: "9005",
      ENUMERRANS_API_PORT: "9999",
    });
    const enableCorsMock = vi.fn<(options: unknown) => void>();
    const listenMock = vi
      .fn<() => Promise<INestApplication>>()
      .mockResolvedValue(undefined as unknown as INestApplication);
    const mockApp = createMock<INestApplication>({
      enableCors: enableCorsMock,
      get: vi.fn<() => CorsService>().mockReturnValue(new CorsService()),
      listen: listenMock,
    });
    const createSpy = vi
      .spyOn(NestFactory, "create")
      .mockResolvedValue(mockApp);

    await import("./enumerrans-api");

    await vi.waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    expect(createLightshipMock).toHaveBeenCalledWith({ port: 9005 });
    expect(listenMock).toHaveBeenCalledWith(9999);
    expect(enableCorsMock).toHaveBeenCalledWith({
      origin: ["http://localhost:8967", "http://127.0.0.1:8967"],
    });
  });

  it("serves the catalog, levels, numbers and number over its database", async () => {
    // The bootstrap tests mock the module; read the real one, and compare by class name.
    const { EnumerransApiModule: RealModule } = await vi.importActual<
      typeof ApiModule
    >("./enumerrans-api.module");
    const imports = Reflect.getMetadata("imports", RealModule) as unknown[];
    const names = imports.map((found) =>
      typeof found === "function" ? found.name : "",
    );

    expect(names).toStrictEqual(
      expect.arrayContaining([
        "DatabaseModule",
        "AttributesModule",
        "CorsModule",
        "LevelsModule",
        "NumberModule",
        "NumbersModule",
        "RequestsModule",
      ]),
    );
  });
});
