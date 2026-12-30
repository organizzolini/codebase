import { createMock } from "@golevelup/ts-vitest";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiBootstrapService } from "./api-bootstrap.service";
import { bootstrapApi } from "./api-bootstrap.utilities";

import type * as ObservabilityModule from "@codebase/observability";
import type { INestApplication } from "@nestjs/common";

const setContext = vi.fn<(context: string) => void>();
const log = vi.fn<(message: string) => void>();

const signalReady = vi.fn<() => void>();
const registerShutdownHandler = vi.fn<(handler: () => Promise<void>) => void>();
const createLightship = vi.fn<
  (configuration?: { port: number }) => Promise<{
    registerShutdownHandler: typeof registerShutdownHandler;
    signalReady: typeof signalReady;
  }>
>();

vi.mock("lightship", () => ({
  createLightship: async (configuration?: { port: number }) =>
    createLightship(configuration),
}));

vi.mock("@codebase/observability", async (importOriginal) => ({
  ...(await importOriginal<typeof ObservabilityModule>()),
  LoggerService: class MockLoggerService {
    public log = log;
    public setContext = setContext;
  },
}));

@Module({})
class ApplicationModule {}

describe(bootstrapApi, () => {
  const close = vi.fn<INestApplication["close"]>();
  const enableCors = vi.fn<INestApplication["enableCors"]>();
  const listen = vi.fn<INestApplication["listen"]>();

  beforeEach(() => {
    createLightship.mockResolvedValue({ registerShutdownHandler, signalReady });
    vi.spyOn(NestFactory, "create").mockResolvedValue(
      createMock<INestApplication>({
        close,
        enableCors,
        get: vi
          .fn<() => ApiBootstrapService>()
          .mockReturnValue(new ApiBootstrapService()),
        listen,
      }),
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("serves the module on its port, then signals lightship ready", async () => {
    await bootstrapApi({
      applicationModule: ApplicationModule,
      corsOrigins: ["*"],
      lightshipPort: 9005,
      port: 9999,
    });

    expect(NestFactory.create).toHaveBeenCalledExactlyOnceWith(
      ApplicationModule,
      expect.objectContaining({ bufferLogs: true }),
    );
    expect(createLightship).toHaveBeenCalledWith({ port: 9005 });
    expect(setContext).toHaveBeenCalledWith("NestApplication");
    expect(enableCors).toHaveBeenCalledWith({ origin: "*" });
    expect(listen).toHaveBeenCalledExactlyOnceWith(9999);
    expect(signalReady).toHaveBeenCalledAfter(listen);
    expect(signalReady).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(
      "🌐 Serving GraphQL API on http://localhost:9999/graphql",
    );
  });

  it("allows only the listed origins, with the other CORS options", async () => {
    const corsOrigins = ["http://localhost:2161", "http://127.0.0.1:2161"];

    await bootstrapApi({
      applicationModule: ApplicationModule,
      corsOptions: { maxAge: 600 },
      corsOrigins,
      lightshipPort: 9000,
      port: 3000,
    });

    expect(enableCors).toHaveBeenCalledWith({
      maxAge: 600,
      origin: corsOrigins,
    });
  });

  it("closes the application when lightship shuts down", async () => {
    await bootstrapApi({
      applicationModule: ApplicationModule,
      corsOrigins: [],
      lightshipPort: 9000,
      port: 3000,
    });

    expect(registerShutdownHandler).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();

    await registerShutdownHandler.mock.calls[0]?.[0]();

    expect(close).toHaveBeenCalledTimes(1);
  });
});
