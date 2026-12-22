import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DependencyOverridesCommand } from "./dependency-overrides.command";
import { DependencyOverridesService } from "./dependency-overrides.service";

const moduleOptions = { mocks: [DependencyOverridesService] };

describe(DependencyOverridesCommand, () => {
  let command: DependencyOverridesCommand;
  let dependencyOverridesService: DependencyOverridesService;
  let reportLines: string[];

  beforeAll(async () => {
    const built = await buildTestingModule(
      DependencyOverridesCommand,
      moduleOptions,
    );

    command = built.instance;
    dependencyOverridesService = built.mock(DependencyOverridesService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    reportLines = [];

    const record = (line: unknown): void => {
      reportLines.push(String(line));
    };

    vi.spyOn(console, "info").mockImplementation(record);
    vi.spyOn(console, "warn").mockImplementation(record);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      DependencyOverridesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(DependencyOverridesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(DependencyOverridesCommand, moduleOptions);
  });

  it("reports that nothing changed", async () => {
    expect.hasAssertions();

    vi.mocked(dependencyOverridesService.refresh).mockReturnValue({
      added: [],
      exempted: [],
      removed: [],
      unpatched: [],
    });

    await command.run();

    expect(reportLines).toStrictEqual(["🔒 No override changed"]);
  });

  it("reports what changed and what needs a person", async () => {
    expect.hasAssertions();

    vi.mocked(dependencyOverridesService.refresh).mockReturnValue({
      added: ["tar@<8.0.2"],
      exempted: ["tar@8.0.2"],
      removed: ["ws@<8.23.0", "multer@<2.5.0"],
      unpatched: ["patches/ws@8.23.0.patch"],
    });

    await command.run();

    expect(reportLines).toStrictEqual([
      "🧹 Removed stale overrides: ws@<8.23.0, multer@<2.5.0",
      "➕ Added overrides: tar@<8.0.2",
      "⚠️  No longer applied, so delete each: patches/ws@8.23.0.patch",
      "⚠️  Exempted from the release-age cooldown, so review each: tar@8.0.2",
    ]);
  });
});
