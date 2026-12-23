import { vi } from "vitest";

import type { TemporaryWorkspace } from "./temporary-workspace";

/**
 * Points this process at a temporary workspace: its working directory, home, and shell.
 * Undone by `vi.unstubAllEnvs()` and `vi.restoreAllMocks()`.
 */
export function enterWorkspace(
  workspace: TemporaryWorkspace,
  shell = "/bin/zsh",
): void {
  vi.spyOn(process, "cwd").mockReturnValue(workspace.root);
  vi.stubEnv("HOME", workspace.home);
  vi.stubEnv("SHELL", shell);
  // A cloud session sets this; a suite must never read a real kubeconfig.
  vi.stubEnv("CLUSTER_READER_KUBECONFIG", undefined);
  // A developer may have these; a suite must never sign in with them.
  vi.stubEnv("GITHUB_PACKAGES_TOKEN", undefined);
  vi.stubEnv("DOCKER_CONFIG", undefined);
  // These suites run under Nx, which sets this; the code under test reads it.
  vi.stubEnv("NX_TASK_TARGET_PROJECT", undefined);
}
