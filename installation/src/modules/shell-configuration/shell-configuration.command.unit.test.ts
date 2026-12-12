import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../testing/environment";
import { createFakeMachine } from "../../../testing/fake-machine";
import { captureReport } from "../../../testing/report";
import { createTemporaryWorkspace } from "../../../testing/temporary-workspace";

import { ShellConfigurationCommand } from "./shell-configuration.command";
import { ShellConfigurationService } from "./shell-configuration.service";

import type { TemporaryWorkspace } from "../../../testing/temporary-workspace";

const NVM_PREFIX = "/opt/homebrew/opt/nvm";

describe(ShellConfigurationCommand, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];

  /** Builds the command over the real service and these tools. */
  const createCommand = async (
    installed: string[],
  ): Promise<ShellConfigurationCommand> => {
    const { providers } = createFakeMachine({
      installed,
      responses: { "brew --prefix nvm": { stdout: `${NVM_PREFIX}\n` } },
    });
    const { module } = await buildTestingModule(ShellConfigurationCommand, {
      providers: [ShellConfigurationService, ...providers],
    });

    return module.resolve(ShellConfigurationCommand);
  };

  /** Reads a startup file from the temporary home directory. */
  const readHomeFile = (name: string): string =>
    fs.readFileSync(path.join(workspace.home, name), "utf8");

  beforeEach(() => {
    workspace = createTemporaryWorkspace();
    report = captureReport();
  });

  afterEach(() => {
    workspace.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ShellConfigurationCommand, {
      mocks: [ShellConfigurationService],
    });

    expect(instance).toBeInstanceOf(ShellConfigurationCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ShellConfigurationCommand, {
      mocks: [ShellConfigurationService],
    });
  });

  it("writes every block to .zshrc, with completions only for installed tools", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    const subject = await createCommand(["pnpm", "gh", "terraform"]);

    await subject.run();

    const zshrc = readHomeFile(".zshrc");

    expect(zshrc).toContain(
      `# codebase: nvm configuration\nexport NVM_DIR="$HOME/.nvm"\n[ -s "${NVM_PREFIX}/nvm.sh" ] && . "${NVM_PREFIX}/nvm.sh"\n[ -s "${NVM_PREFIX}/etc/bash_completion.d/nvm" ] && . "${NVM_PREFIX}/etc/bash_completion.d/nvm"\n`,
    );
    expect(zshrc).toContain(
      "# codebase: GPG TTY for commit signing\nexport GPG_TTY=$(tty)\n",
    );
    expect(zshrc).toContain(
      '# codebase: Node.js memory limit\nexport NODE_OPTIONS="--max-old-space-size=8192"\n',
    );
    expect(zshrc).toContain(
      '# codebase: shell completions\neval "$(pnpm completion zsh)"\neval "$(gh completion -s zsh)"\n',
    );
    expect(zshrc).not.toContain("kubectl completion");
    expect(zshrc).toContain(
      "complete -o nospace -C /usr/local/bin/terraform terraform",
    );
    expect(zshrc).not.toContain("processes.sh");
    expect(zshrc).not.toContain("shell utility functions");
    expect(report).toStrictEqual([
      "🐚 Configuring shell...",
      `🐚 Configuring shell in ${path.join(workspace.home, ".zshrc")}...`,
      `✅ Shell configuration updated in ${path.join(workspace.home, ".zshrc")}`,
    ]);
  });

  it("removes the processes.sh block an earlier run wrote, and keeps the rest", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    fs.writeFileSync(
      path.join(workspace.home, ".zshrc"),
      [
        "alias ll='ls -l'",
        "",
        "# codebase: shell utility functions",
        '[ -f "/old/checkout/scripts/shell/processes.sh" ] && . "/old/checkout/scripts/shell/processes.sh"',
        "",
        "export KEEP=1",
        "",
      ].join("\n"),
    );
    const subject = await createCommand([]);

    await subject.run();
    const first = readHomeFile(".zshrc");
    await subject.run();

    expect(first).not.toContain("processes.sh");
    expect(first).not.toContain("shell utility functions");
    expect(first).toMatch(/^alias ll='ls -l'\n\n\nexport KEEP=1\n/u);
    expect(readHomeFile(".zshrc")).toBe(first);
  });

  it("leaves a marker alone when the line after it is not the processes.sh one", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    fs.writeFileSync(
      path.join(workspace.home, ".zshrc"),
      "# codebase: shell utility functions\nexport MINE=1\n",
    );
    const subject = await createCommand([]);

    await subject.run();

    expect(readHomeFile(".zshrc")).toContain(
      "# codebase: shell utility functions\nexport MINE=1\n",
    );
  });

  it("upgrades the memory limit an earlier run wrote, once", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    fs.writeFileSync(
      path.join(workspace.home, ".zshrc"),
      '# codebase: Node.js memory limit\nexport NODE_OPTIONS="--max-old-space-size=2048"\n',
    );
    const subject = await createCommand([]);

    await subject.run();
    const first = readHomeFile(".zshrc");
    await subject.run();

    expect(first).toContain(
      '# codebase: Node.js memory limit\nexport NODE_OPTIONS="--max-old-space-size=8192"\n',
    );
    expect(first).not.toContain("2048");
    expect(readHomeFile(".zshrc")).toBe(first);
  });

  it("leaves a memory limit the developer changed alone", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    fs.writeFileSync(
      path.join(workspace.home, ".zshrc"),
      '# codebase: Node.js memory limit\nexport NODE_OPTIONS="--max-old-space-size=4096"\n',
    );
    const subject = await createCommand([]);

    await subject.run();

    expect(readHomeFile(".zshrc")).toContain("--max-old-space-size=4096");
    expect(readHomeFile(".zshrc")).not.toContain("--max-old-space-size=8192");
  });

  it("adds nothing the second time it runs", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    const subject = await createCommand(["pnpm", "terraform"]);

    await subject.run();
    const first = readHomeFile(".zshrc");
    await subject.run();

    expect(readHomeFile(".zshrc")).toBe(first);
  });

  it("keeps what a startup file already holds", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    fs.writeFileSync(path.join(workspace.home, ".zshrc"), "alias ll='ls -l'\n");
    const subject = await createCommand([]);

    await subject.run();

    expect(readHomeFile(".zshrc")).toMatch(
      /^alias ll='ls -l'\n\n# codebase: nvm/u,
    );
  });

  it("configures .bashrc and, when it exists, .bash_profile with bash completions", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/bash");
    fs.writeFileSync(path.join(workspace.home, ".bash_profile"), "");
    const subject = await createCommand(["pnpm"]);

    await subject.run();

    expect(readHomeFile(".bashrc")).toContain('eval "$(pnpm completion bash)"');
    expect(readHomeFile(".bash_profile")).toContain(
      "# codebase: nvm configuration",
    );
  });

  it("wires completions for every installed tool, and for bash when the file is .bashrc", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/bash");
    const subject = await createCommand(["pnpm", "kubectl", "helm", "gh"]);

    await subject.run();

    expect(readHomeFile(".bashrc")).toContain(
      [
        "# codebase: shell completions",
        'eval "$(pnpm completion bash)"',
        'eval "$(kubectl completion bash)"',
        'eval "$(helm completion bash)"',
        'eval "$(gh completion -s bash)"',
        "",
      ].join("\n"),
    );
    expect(fs.existsSync(path.join(workspace.home, ".bash_profile"))).toBe(
      false,
    );
  });

  it("writes the pnpm and Terraform blocks as the shell will read them", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    const subject = await createCommand(["terraform"]);

    await subject.run();

    const zshrc = readHomeFile(".zshrc");

    expect(zshrc).toContain(
      [
        "# codebase: pnpm global bin",
        'export PNPM_HOME="$HOME/.local/share/pnpm"',
        'case ":$PATH:" in *":$PNPM_HOME/bin:"*) ;; *) export PATH="$PNPM_HOME/bin:$PNPM_HOME:$PATH" ;; esac',
        "",
      ].join("\n"),
    );
    expect(zshrc).toContain(
      [
        "# codebase: terraform completion",
        "autoload -U +X bashcompinit && bashcompinit 2>/dev/null",
        "complete -o nospace -C /usr/local/bin/terraform terraform",
        "",
      ].join("\n"),
    );
  });

  it("stops, writing nothing, when Homebrew cannot say where nvm is", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/bin/zsh");
    const { providers } = createFakeMachine({
      responses: { "brew --prefix nvm": { status: 1 } },
    });
    const { module } = await buildTestingModule(ShellConfigurationCommand, {
      providers: [ShellConfigurationService, ...providers],
    });
    const subject = await module.resolve(ShellConfigurationCommand);

    await expect(subject.run()).rejects.toThrow(
      "❌ brew --prefix nvm exited 1",
    );

    expect(fs.existsSync(path.join(workspace.home, ".zshrc"))).toBe(false);
  });

  it("tells the user what to add by hand when the shell is unknown", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace);
    vi.stubEnv("SHELL", undefined);
    const subject = await createCommand([]);

    await subject.run();

    expect(report[1]).toBe(
      "⚠️  Unsupported shell. Please add the following to your shell config manually:",
    );
  });

  it("tells the user what to add by hand for any other shell", async () => {
    expect.hasAssertions();

    enterWorkspace(workspace, "/usr/bin/fish");
    const subject = await createCommand([]);

    await subject.run();

    expect(report).toStrictEqual([
      "🐚 Configuring shell...",
      "⚠️  Unsupported shell. Please add the following to your shell config manually:",
      '   export NVM_DIR="$HOME/.nvm"',
      `   [ -s "${NVM_PREFIX}/nvm.sh" ] && . "${NVM_PREFIX}/nvm.sh"`,
      '   export PNPM_HOME="$HOME/.local/share/pnpm"',
      "   export GPG_TTY=$(tty)",
      '   export NODE_OPTIONS="--max-old-space-size=8192"',
    ]);
    expect(fs.readdirSync(workspace.home)).toStrictEqual([]);
  });
});
