import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorProbeExpressionsService,
  SempientorProbePointsService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProbeCommand } from "./probe.command";

const PROVIDERS = [SempientorProbeExpressionsService];

const FIRST = "00000000-0000-4000-8000-000000000001";
const SECOND = "00000000-0000-4000-8000-000000000002";
const MATCH = {
  distance: 0.12345,
  gloss: "a quiet end",
  lemma: "hush",
  partOfSpeech: "noun",
  senseId: "sense",
};

describe(ProbeCommand, () => {
  /** The command with the service mocked. */
  async function build(): ReturnType<typeof buildTestingModule<ProbeCommand>> {
    return buildTestingModule(ProbeCommand, {
      mocks: [SempientorProbePointsService],
      providers: PROVIDERS,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProbeCommand, {
      mocks: [SempientorProbePointsService],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ProbeCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ProbeCommand, {
      mocks: [SempientorProbePointsService],
      providers: PROVIDERS,
    });
  });

  it("returns the options as given", async () => {
    const { instance } = await build();

    expect(instance.parseIncludeOperands()).toBe(true);
    expect(instance.parseLimit("7")).toBe(7);
    expect(() => instance.parseLimit("7abc")).toThrow("whole number");
    expect(() => instance.parseLimit("")).toThrow("whole number");
  });

  it("probes the expression and logs the matches ranked", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await build();
    const service = mock(SempientorProbePointsService);

    service.probe.mockResolvedValue([MATCH]);

    await instance.run([FIRST, "-", `0.5*${SECOND}`], {
      includeOperands: true,
      limit: 3,
    });

    expect(service.probe).toHaveBeenCalledExactlyOnceWith({
      count: 3,
      includeOperands: true,
      operands: [
        { sense: FIRST, weight: 1 },
        { sense: SECOND, weight: -0.5 },
      ],
    });
    expect(logger.log).toHaveBeenCalledWith("🧭 Probed the point", undefined, {
      nearest: [
        {
          distance: 0.1235,
          gloss: "a quiet end",
          lemma: "hush",
          partOfSpeech: "noun",
          rank: 1,
          senseId: "sense",
        },
      ],
    });
  });
});
