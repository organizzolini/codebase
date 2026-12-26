import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import {
  ExecutionService,
  GitService,
  LocatorService,
} from "@codebase/processes";

import {
  ALLOWED_SIGNERS_FILE_NAME,
  ALLOWED_SIGNERS_NAMESPACES,
  EMPTY_TREE_HASH,
  LENGTH_PREFIX_BYTES,
  OPENSSH_PACKAGE,
  PROBE_MESSAGE,
  SSH_DIRECTORY_MODE,
  SSH_DIRECTORY_NAME,
  SSH_SIGNATURE_MAGIC,
  SSH_SIGNATURE_PATTERN,
  SSH_SIGNATURE_PREFIX_LENGTH,
  WHITESPACE_PATTERN,
} from "./ssh-signing.constants";

/**
 * Makes SSH commit signatures verifiable. Reads the public key from a signature the signer just made,
 * since its private key may be out of reach. Installs `ssh-keygen` and writes an allowed signers file.
 * A step that cannot finish prints why and leaves the rest alone.
 */
@Injectable()
export class SshSigningService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly git: GitService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SshSigningService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Installs `ssh-keygen` through apt when it is missing and apt is usable. */
  private installSshKeygen(): void {
    if (this.locator.locate("ssh-keygen") !== undefined) {
      return;
    }

    if (
      process.getuid?.() !== 0 ||
      this.locator.locate("apt-get") === undefined
    ) {
      console.info(
        "⚠️  ssh-keygen is missing and cannot be installed here, so SSH signatures cannot be verified.",
      );

      return;
    }

    console.info(`📦 Installing ${OPENSSH_PACKAGE}...`);

    const updated = this.execution.execute(["apt-get", "update", "-qq"], {
      output: "inherit",
    });
    const installed = this.execution.execute(
      [
        "apt-get",
        "install",
        "-y",
        "-qq",
        "--no-install-recommends",
        OPENSSH_PACKAGE,
      ],
      { output: "inherit" },
    );

    if (updated.status !== 0 || installed.status !== 0) {
      console.info(
        `⚠️  Could not install ${OPENSSH_PACKAGE}, so SSH signatures cannot be verified.`,
      );
    }
  }

  /** Reads one git setting, or an empty string when it is unset. */
  private readGitSetting(name: string): string {
    return this.git.getConfig(name) ?? "";
  }

  /** Signs a throwaway commit and reads the signer's public key out of it. */
  private readSignerKey(): string | undefined {
    const probe = this.execution.execute([
      "git",
      "commit-tree",
      EMPTY_TREE_HASH,
      "-m",
      PROBE_MESSAGE,
      "-S",
    ]);

    if (probe.status !== 0) {
      return undefined;
    }

    const commit = this.execution.execute([
      "git",
      "cat-file",
      "commit",
      probe.stdout.trim(),
    ]);

    return commit.status === 0
      ? this.readSshPublicKey(commit.stdout)
      : undefined;
  }

  /**
   * Reads one length-prefixed string at `offset`, and throws when the length runs past the end.
   * `subarray` would silently truncate instead.
   */
  private readString(data: Buffer, offset: number): Buffer {
    const start = offset + LENGTH_PREFIX_BYTES;
    const end = start + data.readUInt32BE(offset);

    if (end > data.length) {
      throw new RangeError("An SSH string runs past the end of its signature.");
    }

    return data.subarray(start, end);
  }

  /** Lists the key in the allowed signers file once, and returns its path. */
  private writeAllowedSigners(email: string, publicKey: string): string {
    const directory = path.join(os.homedir(), SSH_DIRECTORY_NAME);
    const file = path.join(directory, ALLOWED_SIGNERS_FILE_NAME);

    fs.mkdirSync(directory, { mode: SSH_DIRECTORY_MODE, recursive: true });

    const existing = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";

    if (!existing.includes(publicKey)) {
      const separator = existing === "" || existing.endsWith("\n") ? "" : "\n";

      fs.appendFileSync(
        file,
        `${separator}${this.formatAllowedSigner(email, publicKey)}`,
      );
    }

    return file;
  }

  // 🌎 Public Methods

  /** Installs `ssh-keygen` and points git at an allowed signers file. */
  public configureSshSigning(): void {
    if (this.readGitSetting("gpg.format") !== "ssh") {
      console.info(
        "👍 Git does not sign with SSH, so there are no SSH signatures to verify.",
      );

      return;
    }

    this.installSshKeygen();

    const email = this.readGitSetting("user.email");
    const publicKey = this.readSignerKey();

    if (email === "" || publicKey === undefined) {
      console.info(
        "⚠️  Could not read the SSH signing key and committer email, so signatures cannot be verified.",
      );

      return;
    }

    const file = this.writeAllowedSigners(email, publicKey);

    this.git.setGlobalConfig("gpg.ssh.allowedSignersFile", file);
    console.info(`🔏 SSH signatures are verified against ${file}.`);
  }

  /** One line of an allowed signers file: a principal, its namespaces, a key. */
  public formatAllowedSigner(email: string, publicKey: string): string {
    return `${email} namespaces="${ALLOWED_SIGNERS_NAMESPACES}" ${publicKey}\n`;
  }

  /**
   * Reads the public key from the SSH signature in a commit, as an allowed-signers line.
   * Returns `undefined` for an unsigned or malformed commit.
   */
  public readSshPublicKey(commit: string): string | undefined {
    const armor = SSH_SIGNATURE_PATTERN.exec(commit)?.[1];

    if (armor === undefined) {
      return undefined;
    }

    const data = Buffer.from(
      armor.replaceAll(WHITESPACE_PATTERN, ""),
      "base64",
    );

    if (
      data.subarray(0, SSH_SIGNATURE_MAGIC.length).toString() !==
      SSH_SIGNATURE_MAGIC
    ) {
      return undefined;
    }

    try {
      const publicKey = this.readString(data, SSH_SIGNATURE_PREFIX_LENGTH);
      const type = this.readString(publicKey, 0).toString();

      return type === ""
        ? undefined
        : `${type} ${publicKey.toString("base64")}`;
    } catch {
      return undefined;
    }
  }
}
