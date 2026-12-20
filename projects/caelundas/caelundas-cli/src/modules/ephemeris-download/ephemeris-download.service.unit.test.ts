import fs from "node:fs";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it, type vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  createTemporaryDirectory,
  stubFetch,
  useWorkingDirectory,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  EPHEMERIS_BASE_URL,
  EPHEMERIS_FILENAMES,
  EphemerisFilesMissingError,
} from "./ephemeris-download.constants";
import { EphemerisDownloadService } from "./ephemeris-download.service";

describe(EphemerisDownloadService, () => {
  let service: EphemerisDownloadService;
  let workingDirectory: string;
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  const dataDirectory = (): string =>
    path.join(workingDirectory, "data", "ephemeris");
  const dataFile = (filename: string): string =>
    path.join(dataDirectory(), filename);
  const listing = (): string[] =>
    fs.existsSync(dataDirectory())
      ? fs.readdirSync(dataDirectory()).toSorted()
      : [];

  /** Serves `content` for every file, whatever is asked for. */
  const serve = (content = "ephemeris"): void => {
    const respond = async (): Promise<Response> =>
      new Response(await new Blob([content]).arrayBuffer(), { status: 200 });
    fetchMock.mockImplementation(respond);
  };

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      EphemerisDownloadService,
    ));
  });

  beforeEach(() => {
    workingDirectory = createTemporaryDirectory("download");
    useWorkingDirectory(workingDirectory);
    fetchMock = stubFetch();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EphemerisDownloadService);

    expect(instance).toBeInstanceOf(EphemerisDownloadService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(EphemerisDownloadService);
  });

  it("downloads every file into the data directory", async () => {
    serve("swiss");

    await service.download();

    expect(fetchMock.mock.calls.map(([url]) => url)).toStrictEqual(
      EPHEMERIS_FILENAMES.map(
        (filename) => `${EPHEMERIS_BASE_URL}/${filename}`,
      ),
    );
    expect(listing()).toStrictEqual([...EPHEMERIS_FILENAMES].toSorted());
    expect(fs.readFileSync(dataFile(EPHEMERIS_FILENAMES[0]), "utf8")).toBe(
      "swiss",
    );
  });

  it("leaves no partial file behind once it finishes", async () => {
    serve();

    await service.download();

    expect(listing().filter((name) => name.endsWith(".part"))).toStrictEqual(
      [],
    );
  });

  it("skips the files that are already there", async () => {
    serve("fresh");
    fs.mkdirSync(dataDirectory(), { recursive: true });
    fs.writeFileSync(dataFile(EPHEMERIS_FILENAMES[0]), "kept");

    await service.download();

    expect(fetchMock).toHaveBeenCalledTimes(EPHEMERIS_FILENAMES.length - 1);
    expect(fs.readFileSync(dataFile(EPHEMERIS_FILENAMES[0]), "utf8")).toBe(
      "kept",
    );
  });

  it("downloads nothing when every file is already there", async () => {
    serve();
    fs.mkdirSync(dataDirectory(), { recursive: true });

    for (const filename of EPHEMERIS_FILENAMES) {
      fs.writeFileSync(dataFile(filename), "kept");
    }

    await service.download();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("downloads a file again when the one there is empty", async () => {
    serve("whole");
    fs.mkdirSync(dataDirectory(), { recursive: true });
    fs.writeFileSync(dataFile(EPHEMERIS_FILENAMES[0]), "");

    await service.download();

    expect(fs.readFileSync(dataFile(EPHEMERIS_FILENAMES[0]), "utf8")).toBe(
      "whole",
    );
  });

  it("throws, and keeps nothing, when the server answers with an error", async () => {
    fetchMock.mockResolvedValue(new Response("missing", { status: 404 }));

    await expect(service.download()).rejects.toThrow(
      `Failed to download ${EPHEMERIS_BASE_URL}/${EPHEMERIS_FILENAMES[0]}: HTTP 404`,
    );
    expect(listing()).toStrictEqual([]);
  });

  it("throws, and keeps nothing, when the file arrives empty", async () => {
    serve("");

    await expect(service.download()).rejects.toThrow(
      "Downloaded an empty file",
    );
    expect(listing()).toStrictEqual([]);
  });

  it("removes the partial file when the connection drops mid-download", async () => {
    const dropped = new ReadableStream<Uint8Array>({
      pull(controller): void {
        controller.enqueue(new TextEncoder().encode("half"));
        controller.error(new Error("connection reset"));
      },
    });
    fetchMock.mockResolvedValue(new Response(dropped, { status: 200 }));

    await expect(service.download()).rejects.toThrow("connection reset");
    expect(listing()).toStrictEqual([]);
  });

  it("keeps the files it finished when a later one fails", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("one", { status: 200 }))
      .mockResolvedValueOnce(new Response("nope", { status: 500 }));

    await expect(service.download()).rejects.toThrow("HTTP 500");
    expect(listing()).toStrictEqual([EPHEMERIS_FILENAMES[0]]);
  });

  it("is safe to run again after a failure", async () => {
    fetchMock.mockResolvedValueOnce(new Response("nope", { status: 500 }));

    await expect(service.download()).rejects.toThrow("HTTP 500");

    serve("whole");
    await service.download();

    expect(listing()).toStrictEqual([...EPHEMERIS_FILENAMES].toSorted());
  });

  describe("ephemeris download files", () => {
    let directory: string;

    /** Writes every data file, or the first `count` of them, with content. */
    const writeFiles = (count: number = EPHEMERIS_FILENAMES.length): void => {
      for (const filename of EPHEMERIS_FILENAMES.slice(0, count)) {
        fs.writeFileSync(path.join(directory, filename), "data");
      }
    };

    beforeEach(() => {
      directory = createTemporaryDirectory("ephemeris");
    });

    describe("resolveEphemerisDirectory", () => {
      it("resolves the data directory from the working directory", () => {
        useWorkingDirectory(directory);

        expect(service.resolveEphemerisDirectory()).toBe(
          path.join(directory, "data", "ephemeris"),
        );
      });
    });

    describe("isEphemerisFilePresent", () => {
      it("is true for a file with content", () => {
        writeFiles(1);

        expect(
          service.isEphemerisFilePresent(
            path.join(directory, EPHEMERIS_FILENAMES[0]),
          ),
        ).toBe(true);
      });

      it("is false for a file that does not exist", () => {
        expect(
          service.isEphemerisFilePresent(path.join(directory, "absent")),
        ).toBe(false);
      });

      it("is false for an empty file, which is a failed download", () => {
        const file = path.join(directory, "empty.se1");
        fs.writeFileSync(file, "");

        expect(service.isEphemerisFilePresent(file)).toBe(false);
      });
    });

    describe("findMissingEphemerisFiles", () => {
      it("finds nothing missing when every file is there", () => {
        writeFiles();

        expect(service.findMissingEphemerisFiles(directory)).toStrictEqual([]);
      });

      it("finds every file missing from an empty directory", () => {
        expect(service.findMissingEphemerisFiles(directory)).toStrictEqual([
          ...EPHEMERIS_FILENAMES,
        ]);
      });

      it("finds only the files that are absent or empty", () => {
        writeFiles(1);
        fs.writeFileSync(path.join(directory, EPHEMERIS_FILENAMES[1]), "");

        expect(service.findMissingEphemerisFiles(directory)).toStrictEqual([
          EPHEMERIS_FILENAMES[1],
          EPHEMERIS_FILENAMES[2],
        ]);
      });

      it("treats a directory that does not exist as missing every file", () => {
        expect(
          service.findMissingEphemerisFiles(path.join(directory, "nowhere")),
        ).toHaveLength(EPHEMERIS_FILENAMES.length);
      });
    });

    describe("assertEphemerisFilesPresent", () => {
      it("does not throw when every file is there", () => {
        writeFiles();

        expect(() => {
          service.assertEphemerisFilesPresent(directory);
        }).not.toThrow();
      });

      it("throws naming the directory, each missing file, and the download command", () => {
        writeFiles(1);

        expect(() => {
          service.assertEphemerisFilesPresent(directory);
        }).toThrow(EphemerisFilesMissingError);
        expect(() => {
          service.assertEphemerisFilesPresent(directory);
        }).toThrow(
          `${directory}: ${EPHEMERIS_FILENAMES[1]}, ${EPHEMERIS_FILENAMES[2]}. Download them with \`nx run caelundas-cli:download-ephemeris\`.`,
        );
      });

      it("checks the data directory under the working directory by default", () => {
        useWorkingDirectory(directory);

        expect(() => {
          service.assertEphemerisFilesPresent();
        }).toThrow(path.join(directory, "data", "ephemeris"));
      });

      it("carries the directory and the missing files", () => {
        let caught: unknown;

        try {
          service.assertEphemerisFilesPresent(directory);
        } catch (error) {
          caught = error;
        }

        expect(caught).toMatchObject({
          directory,
          missing: [...EPHEMERIS_FILENAMES],
          name: "EphemerisFilesMissingError",
        });
      });
    });
  });
});
