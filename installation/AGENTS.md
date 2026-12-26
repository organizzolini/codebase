# installation

**Purpose**: Set up a developer machine once Node and pnpm exist: shell configuration, the remaining software, `.env` files, and dependencies. It also holds the checks that guard a session and its skills: `installed-skills`, `vscode-settings`, `session-branch-name`, and `session-worktree-name`, described below. A behavior-preserving port of what the `scripts/local/` shell used to do.

Two commands are maintenance rather than setup. `update-reui-skill` refreshes the vendored ReUI skill; it is not part of `setup`, and an outage prints the retry command and exits 0. `upgrade-dependencies` is what `upgrade-dependencies.yml` runs weekly, and it runs `update-reui-skill` as one of its steps.

`installed-skills` restores the skills `skills-lock.json` declares that are missing from `.agents/skills/`. `postinstall` runs its `write` mode on every `pnpm install`, and `scripts/git/validate-session-skills.sh` runs its `check` mode at session start. `vscode-settings` merges `.vscode/settings.json` into the VS Code Machine settings of a devcontainer, and `post-create-command.sh` runs its `write` mode. Neither is part of `setup`: a laptop has no devcontainer Machine settings, and the lockfile's skills are restored by `pnpm install`, not by the setup steps.

`session-branch-name` and `session-worktree-name` are the session-start checks behind `scripts/git/validate-session-branch-name.sh` and `validate-session-worktree-name.sh`. The branch check reads its pattern and error text from `validate-branch-name.config.cjs`, the file the pre-push hook enforces, so the two never disagree. Neither is part of `setup`: a session hook runs them, and a setup run has nothing to say about the branch or worktree it runs in.

`remote-cache` is part of `setup` on a Mac, after `software`: it asks `linode-cli` for a key that can only read the Nx cache bucket and keeps it in `~/.config/codebase/nx-shared-cache-remote.env` (mode 600, or the file `NX_SHARED_CACHE_REMOTE_ENV_FILE` names), where the session hook reads it. A machine that already has the file is left alone, and without `linode-cli` or a configured token it prints why and skips, so setup never fails on it. Stop the running shared cache server once afterwards so it starts with the key. Linux, meaning a cloud session or the devcontainer, does not run it.

`kubeconfig` is part of `setup` on a Mac, after `remote-cache`. A cloud session is given a read-only kubeconfig, in base64, as `CLUSTER_READER_KUBECONFIG`: when that is set, the command writes it to `.kube/config` (mode 600, folder 700), replacing one that differs, and never calls `linode-cli`; a value that is not a kubeconfig writes nothing and is never printed, and the warning says when an earlier file stays in use. When it is unset, the command asks `linode-cli` for the `organizzolini` cluster's kubeconfig and keeps it in `.kube/config` under the workspace (mode 600; git ignores `.kube`). That is the path both devcontainers already export as `KUBECONFIG`, and `.vscode/settings.json` points the Kubernetes extension (`vs-kubernetes.kubeconfig`) and macOS terminals at it. A workspace that already has the file is left alone (delete it to download a fresh one), and without `linode-cli`, a configured token or a matching cluster it prints why and skips, so setup never fails on it. Linux setup does not run it.

Another is a long-running service rather than setup: `shared-nx-cache` serves Nx's self-hosted remote cache so every git worktree on one machine shares task outputs. It is not part of `setup`.

```bash
bash scripts/installation.sh                     # A fresh machine: the script installs Node and the packages, then calls `setup`, which takes the steps its operating system needs
nx run installation:start:setup                  # Everything this project does, in order
nx run installation:start:software               # Or one step: shell-configuration, software, environment-files, dependencies
nx run installation:start:local-services         # Start a Docker daemon where this machine can run one, get the Postgres image, then start the container
nx run installation:start:update-reui-skill      # Refresh the vendored ReUI skill (also a step of upgrade-dependencies)
nx run installation:start:upgrade-dependencies   # The weekly upgrades (pnpm, node, Python, lockfile, skills), each undone if it fails; set GITHUB_OUTPUT and GITHUB_RUN_ID as the workflow does
nx run installation:installed-skills:check   # Lists locked skills whose SKILL.md is absent; `:write` restores them (postinstall runs it)
nx run installation:vscode-settings:check    # Machine settings hold every workspace key (devcontainer only; `:write` merges them)
nx run installation:start:session-branch-name    # The checked-out branch against the naming convention (the session hook's check; prints only its context)
nx run installation:start:session-worktree-name  # The linked worktree's directory name and gitignore status (the session hook's check; prints only its context)
nx run installation:start:shared-nx-cache           # Serve the local Nx remote cache in the foreground on 127.0.0.1:19750 until Ctrl+C (flags: --port, --directory)
nx run installation:start:kubeconfig             # Write the cluster's kubeconfig into .kube/config (also run by `setup` on a Mac)
nx run installation:start:remote-cache           # Create this machine's read-only key to the Nx cache bucket (also run by `setup` on a Mac)
nx run installation:start:software -- gitleaks trivy postgres-client   # Just these (the setup-codebase action runs it this way too)
```

## What belongs here, and what deliberately does not

The commands run on Node, so whatever installs Node cannot be one of them. These stay in one shell file, `scripts/installation.sh` (Homebrew check, nvm, Node, pnpm, nx, Husky's init file), which sources `scripts/utilities.sh`. The script runs `pnpm install` before calling `setup`, because the commands are written in the packages it installs; the `dependencies` command then runs it again, which is a no-op.

Every command spawns processes only through `ExecutionService` and `SupervisorService` from `@codebase/processes` and prints with `console.info`, so a test replaces the whole machine with `testing/fake-machine.ts` (built on that package's `createProcessesFake`) and runs against a real temporary workspace from `testing/temporary-workspace.ts`. That workspace lives under `node_modules`, never the operating system's temporary directory: a child spawned from there cannot resolve this project's loader on Linux.

| Command                 | Module                                                                    |
| ----------------------- | ------------------------------------------------------------------------- |
| `setup`                 | `modules/setup`                                                           |
| `shell-configuration`   | `modules/shell-configuration`                                             |
| `software`              | `modules/software` (one service per tool)                                 |
| `environment-files`     | `modules/setup/modules/environment-files`                                 |
| `dependencies`          | `modules/dependencies`                                                    |
| `local-services`        | `modules/setup/modules/local-services`                                    |
| `update-reui-skill`     | `modules/dependencies/modules/installed-skills/modules/update-reui-skill` |
| `upgrade-dependencies`  | `modules/dependencies/modules/upgrade-dependencies`                       |
| `installed-skills`      | `modules/dependencies/modules/installed-skills`                           |
| `vscode-settings`       | `modules/shell-configuration/modules/vscode-settings`                     |
| `session-branch-name`   | `modules/session-branch-name`                                             |
| `session-worktree-name` | `modules/session-worktree-name`                                           |
| `kubeconfig`            | `modules/setup/modules/kubeconfig`                                        |
| `remote-cache`          | `modules/setup/modules/remote-cache`                                      |
| `shared-nx-cache`       | `modules/setup/modules/shared-nx-cache`                                   |

Codometer caps a folder at 8 entries, so each child command or helper service nests under the `modules/` folder of the unit that calls or owns it: `environment-files`, `local-services`, `kubeconfig`, `remote-cache`, and `shared-nx-cache` under `setup`; `installed-skills` and `upgrade-dependencies` under `dependencies`; `update-reui-skill` under `installed-skills`; `local-services-lock`, `postgres-image`, and `postgres-roles` under `local-services`; and `vscode-settings` under `shell-configuration`. Never raise the limit; group further into `modules/` folders instead.

`upgrade-dependencies` runs the steps listed in its constants one at a time, from `UPGRADE_STEPS`. A
step is either a list of commands, run in order until one fails, or a task that
a service carries out: `upgrade-pnpm`, `upgrade-node`, `upgrade-python` and `reui` (which calls `update-reui-skill`), with
`package-manifest` editing the `package.json` fields the first two rewrite. A
task throws to say it failed, and returns the version it landed on, which the
pull request shows. No step uses a shell. Before each step the command records
the whole working tree as a git tree, untracked files included, and a step that
fails is undone by restoring that tree, which is what the previous step left, so
a later failure never undoes an earlier success. A skipped step is listed in the
pull request body the command writes to the OS temp directory and names in the
`body_path` output, through `GITHUB_OUTPUT`. Only a step that cannot be undone stops the run. To add an
upgrade, add a step to `UPGRADE_STEPS`: commands when nothing needs deciding, a
new task service when something does. A step that needs the environment rebuilt
after it is undone gives `recover` commands.

`upgrade-node` moves `.nvmrc` and `engines.node` to the newest release of the
major in use, read from nodejs.org, and never crosses a major or goes back.
`upgrade-python` never lowers the version: uv installs the newest stable Python
it knows, which can be older than one the repository already uses.

`software` with names, such as `software gitleaks trivy postgres-client`, installs only those, through `modules/software/modules/software-named/software-named.service.ts`. The names are any tool installed from a release archive (`helm`, `kubectl`, `terraform`, `gitleaks`, `trivy`, `uv`), which only Linux uses, a Go linter built with `go install` from a pinned tag into `~/.local/bin` (`actionlint`, `kubeconform`, `kube-linter`, `pluto`, in `software-go-tools.service.ts`), a Helm plugin installed from a pinned tarball checked against its sha256 on Linux (`helm-unittest`, in `software-helm-plugins.service.ts`; the infrastructure `helm-test` target runs it, and no group includes it), and `postgres-client` (PostgreSQL 18's `pg_dump` and `pg_restore`), which works on both. A name may also be a project group, which stands for every tool that project's Nx targets need: `configuration` (gitleaks, Trivy, actionlint), `infrastructure` (kubeconform, kube-linter, pluto), and `persistence` (`postgres-client`). The `setup-codebase` action's inputs and the devcontainer ask for groups, never tools. They are the same installs `software` makes with no names, so a laptop, a devcontainer, and a CI runner run one version of each; the `setup-codebase` composite action runs it this way after `pnpm install`, with the software its inputs ask for. Naming software changes two things: a tool that cannot be installed fails the run instead of warning, since it was asked for, and the apt steps go through `sudo` when this is not root, as on a runner. It puts `~/.local/bin` first on `PATH`, and in `GITHUB_PATH` when that is set.

From inside Nx (`nx run installation:start:*`), `dependencies` skips `nx reset`, which would delete the workspace data of the Nx process running it; `installation.sh` runs the command with plain `node`, so the reset happens there.

`local-services` runs one at a time, behind the lock in `~/.local/state/local-services.lock`: a second run waits up to three hours for the first, and a lock whose process is gone is taken over. Every command it runs has a time limit. It starts a Docker daemon where needed, then, when `persistence-postgres:local` is missing on x64, pulls the published image (amd64 only) with `GITHUB_PACKAGES_TOKEN`, signed in to `ghcr.io` through `~/.local/state/local-services-docker` as its `DOCKER_CONFIG`, which it deletes afterwards, and again at the start of the next run in case it was killed. Without a token, or when the pull fails, it stops with an error rather than build the image, which can take up to an hour; `persistence:postgres-image:build` does that by hand. A Claude Code cloud setup script runs before the environment's variables are set, so `setup` says the missing token is expected there and carries on, and the session start hook, which has it, pulls the image. Other processors build their own, with output in `~/.local/state/postgres-image-build.log`. It then runs `persistence:postgres:up` and names each project in `POSTGRES_PROJECTS` that has no role, with the command that recreates the database and erases its data. Anything that stops it is printed. The command then exits non-zero when Postgres was not started, which stops a `seed` at that step; a missing role alone does not count. `setup` calls the same service and continues.

`setup` asks `LocatorService.platform()` (from `@codebase/processes`) which machine it is on, so a test covers both. A Mac runs shell configuration, software, files, and dependencies. Linux, which is what a Claude Code cloud session and the devcontainer run, has no Homebrew and no shell to configure, so it runs the files, `software`, and `local-services`; `software` (with `modules/release-archives` and `modules/ssh-signing`) installs a different set there — Helm, kubectl, Terraform, gitleaks, Trivy, and uv from their release archives, Python through uv, linode-cli through `uv tool install`, squawk through pnpm, and PostgreSQL 18 from its apt repository — and on both machines it makes SSH commit signatures verifiable; the script has already run `pnpm install`.

Linux installs run at the same time, through `ExecutionService.executeAsync`, except where one needs another: uv, then Python, then the Python environment and `linode-cli`. Keep any new apt step in the PostgreSQL install or after `installLinuxTools`, since two apt runs fight over one lock. Output is captured, and a tool that fails prints its error output in the warning. A release archive tool whose version is not the pinned one is replaced by the pin, so a new tool needs `versionArguments`. `SupervisorService.time` prints each step's time as `⏱️`, and `scripts/installation.sh` prints the total.

On a Mac, `setup` configures the shell before it installs software, as the script always did, so completions for tools installed in the same run are wired the next time it runs.

`shared-nx-cache` runs a local HTTP server that implements Nx's self-hosted remote cache API (`PUT` and `GET /v1/cache/{hash}`, opaque tar archives keyed by task hash), so a task one worktree ran is a cache hit in every other. It binds to `127.0.0.1` only, never an external address, and checks a bearer token: the built-in `codebase-local-nx-cache` (not a secret, since the server is local) unless `NX_SELF_HOSTED_REMOTE_CACHE_ACCESS_TOKEN` is set, which is the variable Nx reads too. Entries are files in `~/.cache/codebase-nx-shared` (`--directory`), written atomically and never overwritten. On startup and hourly it evicts entries unused for 14 days, then the oldest while the directory exceeds 5 GiB; a read counts as use. It listens on port 19750 (`--port`), runs in the foreground until SIGINT or SIGTERM, and leaves running it in the background to the calling shell. Point Nx at it with `NX_SELF_HOSTED_REMOTE_CACHE_SERVER=http://127.0.0.1:19750`. When `NX_SHARED_CACHE_REMOTE_ENDPOINT`, `_BUCKET`, `_REGION`, `_ACCESS_KEY_ID` and `_SECRET_ACCESS_KEY` are all set, a local miss is answered from that S3-compatible bucket (objects under `nx/`, signed with `aws4fetch`) and kept locally; a bucket that is unreachable, slower than five seconds to read, or errors reads as a miss (an upload gets thirty). A stored upload is copied to the bucket only when `NX_SHARED_CACHE_REMOTE_WRITABLE` is `true`, and never over an existing object. Read-only is enforced by the bucket key's own permission, not this flag, which only saves a request that would be refused.
