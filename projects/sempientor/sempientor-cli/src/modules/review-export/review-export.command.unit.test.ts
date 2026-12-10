import { writeFile } from "node:fs/promises";

import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorExportCandidatesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReviewExportCommand } from "./review-export.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

vi.mock(import("node:fs/promises"));

const MOCKS = [SempientorExportCandidatesService];

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<ReviewExportCommand> {
  service: DeepMocked<SempientorExportCandidatesService>;
}

/** The command built over a mocked service that answers with a small export. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(ReviewExportCommand, {
    mocks: MOCKS,
  });
  const service = built.mock(SempientorExportCandidatesService);

  service.exportCandidates.mockResolvedValue({
    candidates: [],
    exported: 2,
    surveyId: "survey",
    text: "# review\n",
    total: 9,
  });

  return { ...built, service };
}

describe(ReviewExportCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReviewExportCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(ReviewExportCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ReviewExportCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseIncludePending()).toBe(true);
    expect(instance.parseIncludeDecided()).toBe(true);
    expect(instance.parseLimit("20")).toBe(20);
    expect(instance.parseOffset("5")).toBe(5);
    expect(instance.parseOverwrite()).toBe(true);
    expect(instance.parseOutput("review.md")).toBe("review.md");
  });

  it("writes the rendered review to the output file and logs the counts", async () => {
    expect.hasAssertions();

    const { instance, logger, service } = await build();

    await instance.run(["survey"], {
      includePending: true,
      limit: 2,
      offset: 1,
      output: "review.md",
    });

    expect(service.exportCandidates).toHaveBeenCalledExactlyOnceWith({
      includePending: true,
      limit: 2,
      offset: 1,
      surveyId: "survey",
    });
    expect(writeFile).toHaveBeenCalledExactlyOnceWith(
      "review.md",
      "# review\n",
      {
        encoding: "utf8",
        flag: "wx",
      },
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Exported"),
      undefined,
      { exported: 2, output: "review.md", surveyId: "survey", total: 9 },
    );
  });

  it("replaces an existing output file only with --overwrite", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    await instance.run(["survey"], { output: "review.md", overwrite: true });

    expect(writeFile).toHaveBeenCalledWith("review.md", "# review\n", {
      encoding: "utf8",
      flag: "w",
    });
  });

  it("refuses to overwrite an existing output file and names the flag", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(writeFile).mockRejectedValueOnce(
      Object.assign(new Error("exists"), { code: "EEXIST" }),
    );

    await expect(
      instance.run(["survey"], { output: "review.md" }),
    ).rejects.toThrow("review.md already exists; pass --overwrite");
  });

  it("lets another write error through unchanged", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(writeFile).mockRejectedValueOnce(new Error("disk full"));

    await expect(
      instance.run(["survey"], { output: "review.md" }),
    ).rejects.toThrow("disk full");
  });

  it("lets an error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { instance, service } = await build();

    service.exportCandidates.mockRejectedValue(new Error("no such survey"));

    await expect(instance.run([], { output: "review.md" })).rejects.toThrow(
      "no such survey",
    );
    expect(service.exportCandidates).toHaveBeenCalledWith({ surveyId: "" });
  });
});
