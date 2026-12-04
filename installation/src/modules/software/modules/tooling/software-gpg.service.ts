import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import { NO_KEY_INSTRUCTIONS } from "../../software.constants";

/**
 * Installs GPG, points gpg-agent at pinentry-mac, and wires Git commit
 * signing.
 *
 * Every commit must be signed, which branch protection and commitlint
 * enforce. pinentry-mac is the macOS dialog that asks for the passphrase.
 */
@Injectable()
export class SoftwareGpgService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareGpgService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Points gpg-agent at pinentry-mac unless it already names a program. */
  private configureAgent(): void {
    console.info("🔐 Configuring gpg-agent to use pinentry-mac...");

    const directory = path.join(os.homedir(), ".gnupg");
    const configuration = path.join(directory, "gpg-agent.conf");
    const prefix = this.execution
      .executeOrThrow(["brew", "--prefix"])
      .stdout.trim();

    fs.mkdirSync(directory, { recursive: true });
    fs.chmodSync(directory, 0o700);

    if (
      fs.existsSync(configuration) &&
      fs.readFileSync(configuration, "utf8").includes("pinentry-program")
    ) {
      console.info("👍 gpg-agent.conf already configured");

      return;
    }

    fs.appendFileSync(
      configuration,
      `pinentry-program ${prefix}/bin/pinentry-mac\n`,
    );
    console.info("✅ pinentry-mac configured in gpg-agent.conf");
  }

  /** Tells Git to sign with the key, unless a signing key is already set. */
  private configureSigning(keyId: string): void {
    console.info("👍 GPG signing key found");
    console.info(`   Key ID: ${keyId}`);

    const configured = this.execution.execute([
      "git",
      "config",
      "--global",
      "user.signingkey",
    ]);

    if (configured.status === 0) {
      console.info("👍 git signing already configured globally");

      return;
    }

    this.execution.executeOrThrow(
      ["git", "config", "--global", "user.signingkey", keyId],
      { output: "inherit" },
    );
    this.execution.executeOrThrow(
      ["git", "config", "--global", "commit.gpgsign", "true"],
      { output: "inherit" },
    );
    this.execution.executeOrThrow(
      ["git", "config", "--global", "gpg.program", "gpg"],
      { output: "inherit" },
    );
    console.info(`✅ git global signing configured with key ${keyId}`);
  }

  /** Finds the id of the first secret key, such as `ABCDEF1234567890`. */
  private findSigningKeyId(): string | undefined {
    const listing = this.execution.execute([
      "gpg",
      "--list-secret-keys",
      "--keyid-format=long",
    ]);
    const line = listing.stdout
      .split("\n")
      .find((entry) => entry.startsWith("sec"));

    const field = line?.split(/\s+/u)[1];

    // `cut -d/ -f2` returns the whole field when it holds no slash.
    return field?.slice(field.indexOf("/") + 1);
  }

  /** Installs GPG and pinentry-mac through Homebrew unless GPG is present. */
  private installGpg(): void {
    console.info("🔍 Checking for GPG installation...");

    if (this.locator.locate("gpg") === undefined) {
      console.info("📦 GPG not found. Installing via Homebrew...");
      this.execution.executeOrThrow(
        ["brew", "install", "gnupg", "pinentry-mac"],
        { output: "inherit" },
      );
      console.info("✅ gnupg and pinentry-mac installed");

      return;
    }

    const version = this.execution.execute(["gpg", "--version"]);

    console.info(
      `👍 GPG is already installed: ${version.stdout.split("\n", 1).join("")}`,
    );
  }

  // 🌎 Public Methods

  /** Installs GPG, configures its agent, and wires Git signing. */
  public installGpgSigning(): void {
    this.installGpg();
    this.configureAgent();

    console.info("🔐 Checking for existing GPG signing key...");

    const keyId = this.findSigningKeyId();

    if (keyId === undefined) {
      for (const line of NO_KEY_INSTRUCTIONS) {
        console.info(line);
      }
    } else {
      this.configureSigning(keyId);
    }
  }
}
