import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import { CURL_RETRY_ARGUMENTS } from "./release-archives.constants";

import type {
  ReleaseArchiveTool,
  ReleaseDownload,
} from "./release-archives.types";

/**
 * Installs a command-line tool from its published release, for Linux machines with no Homebrew.
 *
 * The archive is checked against its publisher's checksum, and executables land in `~/.local/bin`,
 * which the Linux bootstrap puts on `PATH`.
 */
@Injectable()
export class ReleaseArchivesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ReleaseArchivesService.name);
  }

  // 🔐 Private Fields

  private readonly binaryDirectory = path.join(os.homedir(), ".local", "bin");

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Downloads a URL into a file. */
  private async download(url: string, file: string): Promise<void> {
    await this.execution.executeAsyncOrThrow([
      "curl",
      "-fsSL",
      ...CURL_RETRY_ARGUMENTS,
      "-o",
      file,
      url,
    ]);
  }

  /** Downloads a release, checks it against its published checksum, and unpacks it. */
  private async fetch(
    tool: ReleaseArchiveTool,
    download: ReleaseDownload,
  ): Promise<void> {
    await this.download(
      this.resolveTemplate(tool.downloadUrl, tool, download.architecture),
      path.join(download.directory, download.archive),
    );
    await this.verify(tool, download);
    await this.unpack(tool, download);
  }

  /** Finds the checksum the publisher lists for an archive, whichever way the list is laid out. */
  private findPublishedChecksum(listing: string, archiveName: string): string {
    for (const line of listing.split("\n")) {
      const [hash, name] = line.trim().split(/\s+/u);

      if (
        hash !== undefined &&
        hash !== "" &&
        (name === undefined || name.replace(/^\*/u, "") === archiveName)
      ) {
        return hash.toLowerCase();
      }
    }

    throw new Error(`No checksum is published for ${archiveName}`);
  }

  /** Installs each of the release's executables into `~/.local/bin`; a bare binary takes the tool's name. */
  private async place(
    tool: ReleaseArchiveTool,
    download: ReleaseDownload,
  ): Promise<void> {
    await this.execution.executeAsyncOrThrow([
      "mkdir",
      "-p",
      this.binaryDirectory,
    ]);

    for (const member of tool.members) {
      const file = this.resolveTemplate(member, tool, download.architecture);

      await this.execution.executeAsyncOrThrow([
        "install",
        "-m",
        "0755",
        path.join(download.directory, file),
        path.join(
          this.binaryDirectory,
          tool.format === "binary" ? tool.name : path.basename(file),
        ),
      ]);
    }
  }

  /** Settles what to download for this machine, and makes the folder it goes in. */
  private async prepare(tool: ReleaseArchiveTool): Promise<ReleaseDownload> {
    const architecture = this.resolveArchitecture(tool);
    const scratch = await this.execution.executeAsyncOrThrow(["mktemp", "-d"]);

    return {
      architecture,
      archive: this.resolveTemplate(tool.archiveName, tool, architecture),
      directory: scratch.stdout.trim(),
    };
  }

  /** Reads an installed tool's version, or nothing when it prints none. */
  private async readVersion(
    tool: ReleaseArchiveTool,
  ): Promise<string | undefined> {
    const { stdout } = await this.execution.executeAsync([
      tool.name,
      ...tool.versionArguments,
    ]);

    // The first version is the tool's own; Terraform names the latest one after it.
    return /\d+\.\d+\.\d+/u.exec(stdout)?.[0];
  }

  /** The name this tool uses for this machine's processor, or a thrown error when it publishes none. */
  private resolveArchitecture(tool: ReleaseArchiveTool): string {
    const architecture = tool.architectures[process.arch];

    if (this.locator.platform() !== "linux" || architecture === undefined) {
      throw new Error(
        `${tool.name} is installed from its release archive on Linux only; this is ${this.locator.platform()}/${process.arch}. Use Homebrew instead.`,
      );
    }

    return architecture;
  }

  /** Fills a template's `{version}` and `{architecture}`. */
  private resolveTemplate(
    template: string,
    tool: ReleaseArchiveTool,
    architecture: string,
  ): string {
    return template
      .replaceAll("{architecture}", architecture)
      .replaceAll("{version}", tool.version);
  }

  /** Unpacks what was downloaded, when it is packed at all. */
  private async unpack(
    tool: ReleaseArchiveTool,
    download: ReleaseDownload,
  ): Promise<void> {
    const { archive, directory } = download;

    if (tool.format === "tar.gz") {
      await this.execution.executeAsyncOrThrow(["tar", "-xzf", archive], {
        cwd: directory,
      });
    } else if (tool.format === "zip") {
      await this.execution.executeAsyncOrThrow(["unzip", "-q", "-o", archive], {
        cwd: directory,
      });
    }
  }

  /** Fails unless the downloaded file hashes to what the publisher lists. */
  private async verify(
    tool: ReleaseArchiveTool,
    download: ReleaseDownload,
  ): Promise<void> {
    const { architecture, archive, directory } = download;
    const checksums = path.join(directory, "checksums");

    // Saved first: a retry cannot take back what curl already printed.
    await this.download(
      this.resolveTemplate(tool.checksumUrl, tool, architecture),
      checksums,
    );

    const listing = await this.execution.executeAsyncOrThrow([
      "cat",
      checksums,
    ]);
    const expected = this.findPublishedChecksum(listing.stdout, archive);
    const sum = await this.execution.executeAsyncOrThrow([
      "sha256sum",
      path.join(directory, archive),
    ]);
    const actual = sum.stdout.trim().split(/\s+/u)[0]?.toLowerCase();

    if (actual !== expected) {
      throw new Error(
        `${archive} does not match its published checksum: expected ${expected}, got ${String(actual)}`,
      );
    }
  }

  /** Says so when another copy of the tool comes first on `PATH`. */
  private warnIfNotFirst(tool: ReleaseArchiveTool): void {
    const found = this.locator.locate(tool.name);

    if (found !== undefined && path.dirname(found) !== this.binaryDirectory) {
      console.info(
        `⚠️  ${found} comes before ${this.binaryDirectory} on PATH, so it is still the ${tool.name} that runs.`,
      );
    }
  }

  // 🌎 Public Methods

  /** Installs the tool into `~/.local/bin` unless its pinned version is already a command. */
  public async install(tool: ReleaseArchiveTool): Promise<void> {
    console.info(`🔍 Checking for ${tool.name} installation...`);

    const installed = this.locator.locate(tool.name) !== undefined;
    const version = installed ? await this.readVersion(tool) : undefined;

    if (version === tool.version) {
      console.info(`👍 ${tool.name} ${version} is already installed`);

      return;
    }

    const download = await this.prepare(tool);

    console.info(
      installed
        ? `🔄 ${tool.name} is at ${version ?? "an unknown version"}. Installing ${tool.version}...`
        : `📦 ${tool.name} not found. Installing ${tool.version}...`,
    );

    try {
      await this.fetch(tool, download);
      await this.place(tool, download);
    } finally {
      await this.execution.executeAsync(["rm", "-rf", download.directory]);
    }

    console.info(`✅ ${tool.name} ${tool.version} installed`);
    this.warnIfNotFirst(tool);
  }
}
