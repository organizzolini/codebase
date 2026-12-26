import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeMachine } from "../../../testing/fake-machine";

import { ReleaseArchivesService } from "./release-archives.service";

import type { FakeMachine } from "../../../testing/fake-machine";
import type { ReleaseArchiveTool } from "./release-archives.types";

const TEMPORARY = "/tmp/archive-fixture";
const BINARY_DIRECTORY = path.join(os.homedir(), ".local", "bin");
const HASH = "a".repeat(64);
const CURL = "curl -fsSL --retry 5 --retry-all-errors --retry-delay 2";

const ARCHIVE_TOOL: ReleaseArchiveTool = {
  architectures: { arm64: "arm", x64: "x86" },
  archiveName: "demo_{version}_{architecture}.tar.gz",
  checksumUrl: "https://example.test/{version}/checksums.txt",
  downloadUrl:
    "https://example.test/{version}/demo_{version}_{architecture}.tar.gz",
  format: "tar.gz",
  members: ["demo-{architecture}/demo", "demo-{architecture}/demo-extra"],
  name: "demo",
  version: "1.2.3",
  versionArguments: ["version"],
};

const ZIP_TOOL: ReleaseArchiveTool = {
  ...ARCHIVE_TOOL,
  archiveName: "demo.zip",
  downloadUrl: "https://example.test/demo.zip",
  format: "zip",
  members: ["demo"],
};

const BINARY_TOOL: ReleaseArchiveTool = {
  ...ARCHIVE_TOOL,
  archiveName: "demo",
  checksumUrl: "https://example.test/demo.sha256",
  downloadUrl: "https://example.test/demo",
  format: "binary",
  members: ["demo"],
};

/** Builds the service over a fake Linux machine that publishes the given checksums. */
async function build(
  listing: string,
  machine: FakeMachine = {},
): Promise<{
  commands: string[];
  options: Map<string, { cwd?: string }>;
  service: ReleaseArchivesService;
}> {
  const { commands, options, providers } = createFakeMachine({
    platform: "linux",
    ...machine,
    responses: {
      [`cat ${TEMPORARY}/checksums`]: { stdout: listing },
      [`sha256sum ${TEMPORARY}/demo.zip`]: { stdout: `${HASH}  x\n` },
      [`sha256sum ${TEMPORARY}/demo_1.2.3_x86.tar.gz`]: {
        stdout: `${HASH}  ${TEMPORARY}/demo_1.2.3_x86.tar.gz\n`,
      },
      [`sha256sum ${TEMPORARY}/demo`]: { stdout: `${HASH}  x\n` },
      "mktemp -d": { stdout: `${TEMPORARY}\n` },
      ...machine.responses,
    },
  });
  const { module } = await buildTestingModule(ReleaseArchivesService, {
    providers: [...providers],
  });

  return {
    commands,
    options,
    service: await module.resolve(ReleaseArchivesService),
  };
}

describe(ReleaseArchivesService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReleaseArchivesService, {
      mocks: [LocatorService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(ReleaseArchivesService);
  });

  it("leaves a tool that is already at the pinned version alone", async () => {
    const { commands, service: installer } = await build("", {
      installed: ["demo"],
      responses: { "demo version": { stdout: "demo v1.2.3+g4567\n" } },
    });

    await installer.install(ARCHIVE_TOOL);

    expect(commands).toStrictEqual(["demo version"]);
  });

  // Terraform names the newest release after its own when it is out of date.
  it("replaces a tool at another version, reading the first version it prints", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { commands, service: installer } = await build(
      `${HASH}  demo_1.2.3_x86.tar.gz\n`,
      {
        installed: ["demo"],
        responses: {
          "demo version": { stdout: "demo v1.2.2\nThe latest is 1.2.3.\n" },
        },
      },
    );

    await installer.install(ARCHIVE_TOOL);

    expect(commands).toContain(
      `install -m 0755 ${TEMPORARY}/demo-x86/demo ${BINARY_DIRECTORY}/demo`,
    );
  });

  it("warns when another copy still comes first on PATH", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const info = vi.spyOn(console, "info").mockReturnValue(undefined);
    const { service: installer } = await build(
      `${HASH}  demo_1.2.3_x86.tar.gz\n`,
      { installed: ["demo"] },
    );

    await installer.install(ARCHIVE_TOOL);

    expect(info).toHaveBeenLastCalledWith(
      `⚠️  /usr/local/bin/demo comes before ${BINARY_DIRECTORY} on PATH, so it is still the demo that runs.`,
    );
  });

  it("replaces a tool that prints no version", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { commands, service: installer } = await build(
      `${HASH}  demo_1.2.3_x86.tar.gz\n`,
      { installed: ["demo"], responses: { "demo version": { status: 1 } } },
    );

    await installer.install(ARCHIVE_TOOL);

    expect(commands).toContain(
      `install -m 0755 ${TEMPORARY}/demo-x86/demo ${BINARY_DIRECTORY}/demo`,
    );
  });

  it("downloads, verifies, unpacks, and installs every executable", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const {
      commands,
      options,
      service: installer,
    } = await build(`0000  other.tar.gz\n${HASH}  demo_1.2.3_x86.tar.gz\n`);

    await installer.install(ARCHIVE_TOOL);

    expect(commands).toStrictEqual([
      "mktemp -d",
      `${CURL} -o ${TEMPORARY}/demo_1.2.3_x86.tar.gz https://example.test/1.2.3/demo_1.2.3_x86.tar.gz`,
      `${CURL} -o ${TEMPORARY}/checksums https://example.test/1.2.3/checksums.txt`,
      `cat ${TEMPORARY}/checksums`,
      `sha256sum ${TEMPORARY}/demo_1.2.3_x86.tar.gz`,
      "tar -xzf demo_1.2.3_x86.tar.gz",
      `mkdir -p ${BINARY_DIRECTORY}`,
      `install -m 0755 ${TEMPORARY}/demo-x86/demo ${BINARY_DIRECTORY}/demo`,
      `install -m 0755 ${TEMPORARY}/demo-x86/demo-extra ${BINARY_DIRECTORY}/demo-extra`,
      `rm -rf ${TEMPORARY}`,
    ]);
    expect(options.get("tar -xzf demo_1.2.3_x86.tar.gz")?.cwd).toBe(TEMPORARY);
  });

  it("matches a checksum written with a binary-mode marker", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { commands, service: installer } = await build(
      `${HASH} *demo_1.2.3_x86.tar.gz\n`,
    );

    await installer.install(ARCHIVE_TOOL);

    expect(commands).toContain(`rm -rf ${TEMPORARY}`);
  });

  it("unzips a zip archive", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const {
      commands,
      options,
      service: installer,
    } = await build(`${HASH}  demo.zip\n`);

    await installer.install(ZIP_TOOL);

    expect(commands).toContain("unzip -q -o demo.zip");
    expect(options.get("unzip -q -o demo.zip")?.cwd).toBe(TEMPORARY);
  });

  it("installs a bare binary without unpacking it", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { commands, service: installer } = await build(HASH);

    await installer.install(BINARY_TOOL);

    expect(commands.join("\n")).not.toMatch(/tar |unzip /u);
    expect(commands).toContain(
      `install -m 0755 ${TEMPORARY}/demo ${BINARY_DIRECTORY}/demo`,
    );
  });

  it("cleans up and installs nothing when the checksum does not match", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { commands, service: installer } = await build(
      `${"b".repeat(64)}  demo_1.2.3_x86.tar.gz\n`,
    );

    await expect(installer.install(ARCHIVE_TOOL)).rejects.toThrow(
      "does not match its published checksum",
    );
    expect(commands).toContain(`rm -rf ${TEMPORARY}`);
    expect(commands.join("\n")).not.toContain("install -m");
  });

  it("fails when no checksum is published for the archive", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("x64");
    const { service: installer } = await build("0000  other.tar.gz\n\n");

    await expect(installer.install(ARCHIVE_TOOL)).rejects.toThrow(
      "No checksum is published",
    );
  });

  it("refuses a platform the archives are not for", async () => {
    const { commands, service: installer } = await build("", {
      platform: "darwin",
    });

    await expect(installer.install(ARCHIVE_TOOL)).rejects.toThrow("Linux only");
    expect(commands).toStrictEqual([]);
  });

  it("refuses an architecture the tool publishes nothing for", async () => {
    vi.spyOn(process, "arch", "get").mockReturnValue("ia32");
    const { service: installer } = await build("");

    await expect(installer.install(ARCHIVE_TOOL)).rejects.toThrow("Linux only");
  });
});
