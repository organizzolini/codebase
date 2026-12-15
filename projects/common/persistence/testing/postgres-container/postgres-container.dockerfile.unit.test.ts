import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildDockerfileImage,
  startPostgresContainer,
} from "./postgres-container.utilities";

// 🎭 Mocks

const { build, constructed, start, withBuildArgs } = vi.hoisted(() => {
  const build = vi.fn<(image: string) => Promise<void>>();
  const withBuildArgs = vi.fn<
    (args: Record<string, string>) => { build: typeof build }
  >(() => ({ build }));
  const constructed = vi.fn<(image: string) => void>();
  const start = vi.fn<() => Promise<never>>();

  return { build, constructed, start, withBuildArgs };
});

vi.mock("@testcontainers/postgresql", () => ({
  PostgreSqlContainer: class {
    constructor(image: string) {
      constructed(image);
    }

    static fromDockerfile(): { withBuildArgs: typeof withBuildArgs } {
      return { withBuildArgs };
    }

    async start(): Promise<never> {
      return start();
    }

    withCopyContentToContainer(): this {
      return this;
    }

    withEnvironment(): this {
      return this;
    }
  },
}));

// 🧪 Tests

describe(startPostgresContainer, () => {
  beforeEach(() => {
    build.mockReset();
    build.mockResolvedValue(undefined);
    withBuildArgs.mockClear();
    constructed.mockClear();
    start.mockReset();
    start.mockRejectedValue(new Error("Not started in this test."));
  });

  describe(buildDockerfileImage, () => {
    it("shares one build between concurrent callers for the same Dockerfile and base", async () => {
      expect.hasAssertions();

      const [first, second] = await Promise.all([
        buildDockerfileImage("/shared/shared.Dockerfile", "base:shared"),
        buildDockerfileImage("/shared/shared.Dockerfile", "base:shared"),
      ]);

      expect(second).toBe(first);
      expect(withBuildArgs).toHaveBeenCalledWith({ BASE_IMAGE: "base:shared" });
      expect(build).toHaveBeenCalledTimes(1);
    });

    it("builds again after a rejected build instead of reusing it", async () => {
      expect.hasAssertions();

      build
        .mockRejectedValueOnce(new Error("The pull was denied."))
        .mockResolvedValueOnce(undefined);

      await expect(
        buildDockerfileImage("/retry/retry.Dockerfile", "base:retry"),
      ).rejects.toThrow("The pull was denied.");
      await expect(
        buildDockerfileImage("/retry/retry.Dockerfile", "base:retry"),
      ).resolves.toMatch(/^localhost\//);

      expect(build).toHaveBeenCalledTimes(2);
    });
  });

  it("builds each base in images order and starts the first image that builds", async () => {
    expect.hasAssertions();

    build
      .mockRejectedValueOnce(new Error("The pull was denied."))
      .mockResolvedValueOnce(undefined);

    await expect(
      startPostgresContainer({
        dockerfile: "/fall/through.Dockerfile",
        images: ["base:first", "base:second"],
        migrations: [],
        project: "fixture",
      }),
    ).rejects.toThrow("Not started in this test.");

    expect(withBuildArgs.mock.calls).toStrictEqual([
      [{ BASE_IMAGE: "base:first" }],
      [{ BASE_IMAGE: "base:second" }],
    ]);

    const names = build.mock.calls.map(([name]) => name);

    expect(names).toHaveLength(2);
    expect(constructed.mock.calls).toStrictEqual([[names[1]]]);
  });

  it("names every base and keeps each build error when every build fails", async () => {
    expect.hasAssertions();

    build.mockRejectedValue(new Error("The pull was denied."));

    const failure: unknown = await startPostgresContainer({
      dockerfile: "/fall/none.Dockerfile",
      images: ["base:first", "base:second"],
      migrations: [],
      project: "fixture",
    }).catch((error: unknown) => error);

    if (
      !(failure instanceof Error) ||
      !(failure.cause instanceof AggregateError)
    ) {
      throw new Error("Expected a build failure with an AggregateError cause.");
    }

    expect(failure.message).toBe(
      "Unable to build a Postgres test image. base:first: Error: The pull was denied.; base:second: Error: The pull was denied.",
    );
    expect(failure.cause).toStrictEqual(
      new AggregateError(
        [new Error("The pull was denied."), new Error("The pull was denied.")],
        "Every base failed to build.",
      ),
    );
  });
});
