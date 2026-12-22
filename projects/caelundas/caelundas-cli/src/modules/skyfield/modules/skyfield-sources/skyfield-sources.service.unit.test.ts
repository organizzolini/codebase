import fs from "node:fs";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it, type vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { stubFetch, useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  SKYFIELD_SOURCE_URLS,
  SkyfieldSourceError,
} from "./skyfield-sources.constants";
import { SkyfieldSourcesService } from "./skyfield-sources.service";

describe(SkyfieldSourcesService, () => {
  const getDirectory = useTemporaryDirectory("skyfield-sources");
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;
  let service: SkyfieldSourcesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldSourcesService));
  });

  beforeEach(() => {
    fetchMock = stubFetch();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldSourcesService);

    expect(instance).toBeInstanceOf(SkyfieldSourcesService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SkyfieldSourcesService);
  });

  it("downloads a source given as a URL and reads one given as a path", async () => {
    const stars = path.join(getDirectory(), "hyg.csv");
    fs.writeFileSync(stars, "local stars");
    fetchMock
      .mockResolvedValueOnce(new Response("remote borders"))
      .mockResolvedValueOnce(new Response("remote constellations"))
      .mockResolvedValueOnce(new Response("remote lines"));

    await expect(
      service.read({ ...SKYFIELD_SOURCE_URLS, stars }),
    ).resolves.toStrictEqual({
      borders: "remote borders",
      constellations: "remote constellations",
      lines: "remote lines",
      stars: "local stars",
    });
    expect(fetchMock.mock.calls).toStrictEqual([
      [SKYFIELD_SOURCE_URLS.borders],
      [SKYFIELD_SOURCE_URLS.constellations],
      [SKYFIELD_SOURCE_URLS.lines],
    ]);
  });

  it("refuses a download the server answers with an error, naming its URL", async () => {
    fetchMock.mockResolvedValue(new Response("missing", { status: 404 }));

    const reading = service.read(SKYFIELD_SOURCE_URLS);

    await expect(reading).rejects.toThrow(SkyfieldSourceError);
    await expect(reading).rejects.toThrow(
      /^Failed to download https:.+: HTTP 404$/u,
    );
  });

  it("pins every default source to a commit, so a run always loads the same sky", () => {
    for (const url of Object.values(SKYFIELD_SOURCE_URLS)) {
      expect(url).toMatch(
        /^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[\da-f]{40}\//u,
      );
    }
  });
});
