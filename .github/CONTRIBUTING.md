# Contributing to Codebase

Thank you for contributing! This guide covers the development workflow, code standards, and release process.

By participating, you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md).

[AGENTS.md](../AGENTS.md) is the deeper reference for conventions, project layout, and the toolchains this repository publishes. This guide is the shorter path: what to install, what to run, and what the checks will reject.

## Table of Contents

- [Contributing to Codebase](#contributing-to-codebase)
  - [Table of Contents](#table-of-contents)
  - [Getting Started](#getting-started)
    - [Option 1: Local Setup (macOS, Recommended)](#option-1-local-setup-macos-recommended)
    - [Option 2: Dev Container](#option-2-dev-container)
    - [Commit Signing (Required)](#commit-signing-required)
    - [Workspace Structure](#workspace-structure)
  - [Development Workflow](#development-workflow)
    - [Basic Commands](#basic-commands)
    - [Python Tooling](#python-tooling)
    - [The Gates](#the-gates)
  - [Code Standards](#code-standards)
    - [Nx Boundaries](#nx-boundaries)
    - [Size Limits](#size-limits)
    - [Coverage Gates](#coverage-gates)
  - [Toolchains](#toolchains)
  - [Git Hooks (Husky)](#git-hooks-husky)
  - [Working in a Git Worktree](#working-in-a-git-worktree)
  - [Branch Naming Guidelines](#branch-naming-guidelines)
  - [Commit Guidelines](#commit-guidelines)
    - [Types](#types)
    - [Scopes](#scopes)
  - [Release Significance](#release-significance)
  - [Issues and Planning](#issues-and-planning)
  - [Pull Request Process](#pull-request-process)
  - [Release Process](#release-process)
  - [Code Ownership](#code-ownership)
  - [Environment Variables](#environment-variables)
    - [Root (`.env.default`)](#root-envdefault)
    - [caelundas-cli (`projects/caelundas/caelundas-cli/.env.default`)](#caelundas-cli-projectscaelundascaelundas-clienvdefault)
  - [Dependency Update Workflow](#dependency-update-workflow)
  - [Additional Resources](#additional-resources)
  - [Getting Help](#getting-help)
  - [License](#license)

## Getting Started

### Option 1: Local Setup (macOS, Recommended)

The fastest way to get started on macOS is the setup script, which installs every required tool via Homebrew and then installs project dependencies.

**Prerequisites:**

- **macOS** with [Homebrew](https://brew.sh/) installed
- **Git**: Latest stable version
- **[Docker Desktop](https://www.docker.com/products/docker-desktop/)**: Required for the SearxNG and caelundas containers

**Setup:**

```bash
git clone https://github.com/Organizzolini/codebase.git
```

```bash
cd codebase && bash scripts/installation.sh
```

The script is a bootstrap. It installs what the real setup needs in order to run, then hands over to the [installation](../installation/AGENTS.md) project's `setup` command, which is tested TypeScript. It runs four stages in order:

| Stage | Step                                | What it does                                                                                                                                                                  |
| ----- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | `scripts/utilities.sh`              | Validates the working directory, loads `.env`, enables `set -e`                                                                                                               |
| 2     | Homebrew, `nvm`, Node, `pnpm`, `nx` | Checks Homebrew, then installs `nvm`, Node, `pnpm`, and `nx`                                                                                                                  |
| 3     | `pnpm install`                      | Installs the packages the `setup` command is written in                                                                                                                       |
| 4     | `installation setup`                | Configures the shell, installs the remaining tools, creates `.env` files, then runs `pnpm install`, `nx reset`, `uv sync --project configuration/python`, and Terraform setup |

On Linux, which is what a Claude Code cloud session and the devcontainer run, the script takes a shorter path. It installs the Node version from `.nvmrc`, shims `node-gyp`, installs the packages, creates the `.env` files, runs the `software` step, which on Linux installs the tools a commit and the security gate need (Helm, kubectl, Terraform, gitleaks, Trivy, uv and Python, squawk, and the PostgreSQL 18 client), and then starts the Docker daemon, when the machine carries one and none is running, and the shared Postgres container. Tools that do not need each other install at the same time, and the log says how long each step took. It skips Homebrew and the shell configuration, which are for a Mac. It also sets up the Husky init file, so git hooks find the tools in `~/.local/bin`, and the global `nx`. It is what a cloud environment's setup script should call.

A step that fails stops setup, and every step is safe to run again. To re-run one, run its command directly: `nx run installation:start:<environment-files|dependencies|shell-configuration|software>`. Run from inside Nx, `dependencies` skips `nx reset`, which would delete the workspace data of the Nx process running it; run `nx reset` yourself.

**What gets installed:**

- **Node.js** toolchain — `nvm`, the Node version pinned in `.nvmrc`, and `pnpm`
- **Python** toolchain — `uv` plus the Python it manages
- **PostgreSQL** for local database work
- **GnuPG** and `pinentry-mac`, because commits must be signed
- **Infrastructure and quality tools** — `gitleaks`, `terraform`, `trivy`, `jq`, `gh`, `helm`, `kubectl`

Stage 4 copies `.env.default` to `.env` for the workspace root and for **every** project that ships a template — existing `.env` files are never overwritten. It also appends `LOCAL_WORKSPACE_FOLDER` to the root `.env` so `docker-compose` volume mounts resolve.

Setup prints a version summary at the end. If a tool is missing from it, re-run the script rather than installing by hand.

### Option 2: Dev Container

Alternatively, use the included dev container for a fully configured environment (useful for Codespaces or when you prefer container isolation).

**Prerequisites:**

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine on Linux)
- [VS Code](https://code.visualstudio.com/) with [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

**Setup:**

1. Clone the repository: `git clone https://github.com/Organizzolini/codebase.git`
2. Open the folder in VS Code
3. Open the command palette (`Ctrl/Cmd+Shift+P`) → **Dev Containers: Reopen in Container**
4. Select a configuration when prompted:
   - **Codebase Devcontainer (Local)** — local machine, Docker-outside-of-Docker (recommended)
   - **Codebase Devcontainer (Cloud)** — GitHub Codespaces or when full Docker isolation is needed, Docker-in-Docker
5. Wait for the container build (~2-3 minutes first time)
6. Start developing!

**Included Tools:**

| Tool       | Version                     | Purpose                                                      |
| ---------- | --------------------------- | ------------------------------------------------------------ |
| Node.js    | 26.13.1                     | JavaScript runtime                                           |
| pnpm       | 11.2.2                      | Package manager                                              |
| Terraform  | latest                      | Infrastructure provisioning (Linode)                         |
| kubectl    | latest                      | Kubernetes cluster management                                |
| Helm       | latest                      | Kubernetes package manager                                   |
| GitHub CLI | latest                      | Repository operations                                        |
| Docker     | DooD (local) / DinD (cloud) | Docker-outside-of-Docker on local; Docker-in-Docker in cloud |

The repository pins Node through `.nvmrc`, and `package.json` declares `engines.node` to match. `.nvmrc` is declarative and only takes effect after running `nvm use`, or after enabling automatic `nvm` directory switching in your shell. Use the pinned version — newer Node majors have broken this repository's commit hooks in ways that are hard to read from the error output.

pnpm is pinned by `packageManager` in the root `package.json`. Node 26 no longer bundles Corepack, so install pnpm at that version yourself, for example with `npm install --global pnpm@<version>`.

**Port Forwarding:**

| Port  | Service           | Auto-Forward |
| ----- | ----------------- | ------------ |
| 3000  | Lexico Dev Server | Notify       |
| 8889  | SearxNG           | Notify       |
| 11434 | Ollama API        | Silent       |

See [.devcontainer/README.md](../.devcontainer/README.md) for detailed configuration and troubleshooting.

### Commit Signing (Required)

Every commit must be signed, with GPG on a local machine or with SSH in a cloud agent session. The `pre-commit` hook refuses to run without a working signing configuration, `pre-push` verifies the signature on every commit being pushed, and `main` is protected against unsigned commits — so this is the first thing to get right, before your first commit.

The local setup script installs `gnupg` and `pinentry-mac` and points `gpg-agent` at the latter, but it cannot create a key for you. If you do not already have one:

```bash
gpg --quick-generate-key "Your Name <you@example.com>" rsa4096 sign 0
```

Then point git at it and turn signing on:

```bash
git config --global user.signingkey "$(gpg --list-secret-keys --keyid-format=long | grep '^sec' | awk '{print $2}' | cut -d'/' -f2)"
```

```bash
git config --global commit.gpgsign true
```

Finally, export the public key and add it to [your GitHub account](https://github.com/settings/keys) so GitHub marks the commits verified:

```bash
gpg --armor --export "$(git config --get user.signingkey)"
```

`scripts/git/check-commit-signing-configuration.sh` checks all of it — `commit.gpgsign`, `user.signingkey`, that a secret key exists for that key, and that signing actually succeeds. Husky runs it for you; never invoke it, or `check-push-commit-signatures.sh`, by hand during a normal commit or push.

Cloud agent sessions sign with SSH instead (`gpg.format=ssh`), through a signer program the harness provides, so there is no GPG key to create. For `gpg.format=ssh` the check confirms the signer program and key file exist, that `ssh-keygen` is installed, that `gpg.ssh.allowedSignersFile` lists the signing key, and that a throwaway commit both signs and verifies. `pre-push` verifies every pushed commit the same way, for either format, and rejects one whose signature is bad or cannot be checked. On Linux, `bash scripts/installation.sh` installs `ssh-keygen` and writes the allowed signers file from the signer's own key, since the harness holds the private key and the file holds only its public half. GitHub also verifies the signature on the pull request once that key is registered on the account.

### Workspace Structure

```text
codebase/
├── projects/           # Every project, one folder each
│   ├── configuration/  # Every shared tool config, the Husky hooks, and the targets that run them
│   ├── <domain>/       # caelundas/, lexico/, meanderaw/ — group one domain's projects
│   └── ic-suite/       # The five IC-suite toolchains, nested one level deeper
├── documentation/      # Agent configuration, guides, planning notes, and generated code documentation
│   ├── agents/         # Per-repository configuration the vendored skills read
│   └── openwiki/       # Generated code documentation — do not hand-edit
├── docs -> documentation          # Symlink: vendored skills hard-code docs/agents and docs/superpowers
├── openwiki -> documentation/openwiki   # Symlink: the OpenWiki CLI hard-codes its output directory
├── scripts/            # Setup, git, and utility scripts
└── .agents/skills/     # Agent skills; every other agent entrypoint symlinks here
```

Every project lives at `projects/<project>/`, or one level deeper in a domain folder (`projects/caelundas/`, `projects/lexico/`, `projects/meanderaw/`) or the IC suite's `projects/ic-suite/<toolchain>/` — a file directly in `projects/` or in a grouping folder is a lint error, not a style preference. Whether a project is an application or a package is its `type:application` or `type:package` tag, not its folder: the tag is what the module-boundary rules read. The full annotated project list is in [README.md](../README.md), kept in step with the workspace by the `readme-projects` target; `nx show projects` prints the same set.

**A package removed from the workspace can still look like a project on a stale checkout.** `readme-projects` and `nx show projects` both key off any directory holding its own `package.json`, not off what git tracks — so a checkout that had a since-removed package built or installed before the removal lands keeps that package's `node_modules/`, `coverage/`, and other untracked build output, and pnpm or Nx can keep treating the directory as a real project from those leftovers alone. `pull`ing the removal only deletes the tracked files; the untracked ones stay until something deletes them. If `readme-projects` names a project that was removed on `main`, or `nx show projects` lists one you know is gone, delete that directory outright rather than tracking down which file is still there — nothing in a removed package's directory is meant to survive.

Scaffold new projects, modules, and components with a conformetry generator rather than by hand; code written in a shape a template already describes starts life failing conformance.

```bash
pnpm exec nx g conformetry:<generator>
```

## Development Workflow

### Basic Commands

```bash
# Create a feature branch (see branch naming conventions)
git checkout -b feat/lexico-your-feature
```

```bash
# Run an application — target names differ by project
pnpm exec nx run lexico-web:start           # Vite dev server with hot reload
pnpm exec nx run caelundas-cli:start          # CLI entry point
pnpm exec nx run meanderaw-cli:repl           # Interactive REPL
```

```bash
# Run tests
pnpm exec nx run <project>:vitest             # Coverage is the default configuration
pnpm exec nx run <project>:vitest:watch       # Watch mode
pnpm exec nx run caelundas-cli:vitest:unit        # One kind: unit, integration, end-to-end
pnpm exec nx run <project>:test-code      # Aggregate — reaches every project's test target
```

```bash
# Code quality — lint-code runs every static analyser in one task graph
pnpm exec nx run-many --target=lint-code                            # check (default)
pnpm exec nx run-many --target=lint-code --configuration=write      # auto-fix
```

```bash
# Or reach for a single tool
pnpm exec nx run-many --target=eslint            # or --configuration=write to fix
pnpm exec nx run-many --target=typecheck
pnpm exec nx run-many --target=type-coverage
pnpm exec nx run-many --target=oxfmt --configuration=write
pnpm exec nx run-many --target=spell-check
pnpm exec nx run-many --target=markdown-lint     # or --configuration=write
pnpm exec nx run-many --target=knip              # or --configuration=write (caution!)
```

```bash
# Committed changes only, selected the way CI selects them
NX_LEGACY_AFFECTED=false NX_BASE=origin/main NX_HEAD=HEAD TARGET=lint-code \
  pnpm exec nx run integration:start:run-affected
```

Prefer that to `nx affected --target=lint-code`, which misses a changed file that only one of the group's checks reads.

Always run tasks through Nx rather than the underlying tool, so caching and the task graph apply. Note there is **no `test` target** in this workspace — the test target is `vitest`, reached through `test-code`.

### Python Tooling

No project in this workspace is Python today. The `uv` workspace in `configuration/python/pyproject.toml` holds the dev tools that the root targets run over files outside any project: `shellcheck` for shell scripts, `yamllint` for YAML, `vulture` for dead code, plus `sqlfluff` and `zizmor`. Its `[tool.ruff]`, `[tool.pyright]` and `[tool.pytest.ini_options]` sections are the settings a future Python project inherits, and a new Python project joins the workspace by adding itself to its `members`.

### The Gates

Every pull request runs two workflows, 🧑‍🎤 Continuous Integration and 🦹 Continuous Compliance, and each check below is one job of one of them. GitHub shows each with its emoji prefix. All of them except 🧮 Normalization Compare are required on `main`: the ruleset in [infrastructure/terraform/modules/github/main.tf](../infrastructure/terraform/modules/github/main.tf) (`local.required_checks`) is the list, and the merge queue runs them again on the merge result. Each maps to targets you can run locally before pushing.

| Check                    | Runs                                                                                                                                                                                                          | Local equivalent                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 🧑‍⚕️ Static                | Typecheck and type coverage, formatting, spelling, markdown and YAML, dead code, and dependency checks                                                                                                        | `run-affected` with `TARGET=typecheck-code,format-code,deprecate-code` |
| 🧶 Lint                  | ESLint, oxlint, and the linters for shell, SQL, Python, CSS, Docker, Helm, Kubernetes, Terraform, and workflows                                                                                               | `run-affected` with `TARGET=lint-code`                                 |
| 💂 Guard                 | Catalog manifests, the lockfile, project ports, the pull request template, the README project table, TypeORM migration SQL, VS Code extensions, and CodeQL status on pull requests                            | `nx affected --target=guard-code`                                      |
| 🔬 Callidescope Measure  | Call-stack depth and breadth limits                                                                                                                                                                           | `nx affected --target=callidescope-measure --configuration=check`      |
| 🕸️ Codependix Measure    | Dependency boundary rules                                                                                                                                                                                     | `nx affected --target=codependix-measure`                              |
| ⏲️ Codometer Measure     | The codometer limits that need no build: comment budgets and directory breadth and depth                                                                                                                      | `nx affected --target=codometer-measure`                               |
| 🪙 Coinagerie Measure    | Every word a project uses is in its glossary, and no other word                                                                                                                                               | `nx affected --target=coinagerie-measure`                              |
| ⏲️ Codometer Compare     | What the pull request changed, as codometer measures it, posted as one pull request comment; passes without comparing off a pull request                                                                      | `nx run configuration:codometer-compare --base=origin/main`            |
| 🔬 Callidescope Compare  | How the pull request changed call stacks, posted as one pull request comment; passes without comparing off a pull request                                                                                     | `nx run configuration:callidescope-compare --base=origin/main`         |
| 🕸️ Codependix Compare    | How the pull request changed dependencies, posted as one pull request comment; passes without comparing off a pull request                                                                                    | `nx run configuration:codependix-compare --base=origin/main`           |
| 🪙 Coinagerie Compare    | How the pull request changed the vocabulary, posted as one pull request comment; passes without comparing off a pull request                                                                                  | `nx run configuration:coinagerie-compare --base=origin/main`           |
| 🧮 Normalization Compare | How the pull request changed the repeated facts of the database projects it affects, posted as one pull request comment; never fails on a finding, and passes without comparing off a pull request            | `nx run integration:normalization-compare --base=origin/main`          |
| 👔 Conformetry Validate  | Generated code against the templates it came from                                                                                                                                                             | `nx affected --target=conformetry-validate`                            |
| 🧑‍🔬 Test (seven checks)   | Unit, integration, and end-to-end tests with coverage thresholds, one check each for Codebase, Common, Affirmancy (with a Postgres client for its database tests), Caelundas, IC Suite, Lexico, and Meanderaw | `nx affected --target=test-code --configuration=coverage`              |
| 🕵️ Secure                | Secrets, Python AST, dependency vulnerabilities, licenses, infrastructure misconfiguration                                                                                                                    | `nx affected --target=secure-code`                                     |
| 👷 Build                 | Builds every buildable project and gates its declared compiled size                                                                                                                                           | `nx affected --target=build-projects`                                  |
| 🤵 End to End IC Suite   | Packs the five ic-suite CLIs and four Nx plugins and runs `*.packed.test.ts` against the installed tarballs                                                                                                   | `nx affected --target=end-to-end`                                      |
| 🧑‍🚀 Infrastructure        | The Terraform plan, posted as a pull request comment; only when `infrastructure/terraform` changes                                                                                                            | `nx run infrastructure:terraform-plan:<root>`                          |
| 🧑‍🏭 Devcontainer          | Builds and tests the dev container image; only when the dev container changes                                                                                                                                 | `.devcontainer/scripts/test-devcontainer.sh`                           |
| 🧑‍⚖️ Comply                | Branch name, pull request title, body, labels, assignees, linked issue, and release significance                                                                                                              | See [Pull Request Process](#pull-request-process)                      |
| 👮 Enforce               | CODEOWNERS rules and workflow security                                                                                                                                                                        | `compliance/src/compliance.main.ts audit-files`                        |

The End to End IC Suite check runs the CLIs through a tarball sandbox and the plugins through a local Verdaccio registry. A draft pull request skips Continuous Integration entirely, so it shows none of these until it is marked ready. CodeQL's `Analyze` jobs are not in the ruleset's required status checks because default setup does not run on `merge_group` events; the ruleset's code-scanning rule and the 💂 Guard leg's pull request check cover CodeQL instead.

Every Test leg also uploads its projects' coverage to [Codecov](https://app.codecov.io/gh/organizzolini/codebase), flagged by leg, on a push to `main` and on a pull request. It signs in with the `CODECOV_TOKEN` Actions secret, which an organization admin copies from Codecov, and a failed upload only warns. `.github/codecov.yml` holds its settings. Coverage appears under each project's `coverage/lcov.info` after `nx run <project>:vitest:coverage`.

🦸 Continuous Deployment runs post-merge on `main` to release the workspace and to build and verify the dev container image. Builds are verified before merge, in the merge queue, and a pull request that changes the dev container builds and tests it there too. 🧝 Continuous Reporting also runs after each merge and commits the code reports, apart from the release, so they can be a few merges behind.

## Code Standards

- **TypeScript**: Explicit return types, no `any`, type imports (`import { type Foo }`), strict null checks, no non-null assertions, `readonly` on never-mutated class properties, exhaustive switches over union types, `.js` extensions on relative imports
- **No abbreviations**: write `request`, `response`, `index`, and `error` in full rather than shortening them — enforced by ESLint for TypeScript identifiers and by CSpell everywhere else, comments and string literals included
- **File naming**: kebab-case; module files take a suffix (`*.service.ts`, `*.command.ts`, `*.module.ts`, `*.constants.ts`, `*.types.ts`, `*.utilities.ts`)
- **Imports**: Auto-sorted (Node built-ins → external → workspace → parent → sibling → index → types), and alphabetical order is enforced for named imports, object literals, object types, class members, and switch cases
- **Formatting**: `oxfmt` is the formatter, not Prettier — 80-column width, 2-space indent, double quotes, trailing commas
- **React**: React 19, TanStack Router, shadcn/ui through `@codebase/presentation`, Tailwind CSS
- **Documentation**: TSDoc on public APIs where it adds non-obvious context; update docs alongside code

**Never silence an error.** No `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, or `nocheck` comments; no loosening `compilerOptions`; no adding ESLint `ignores` or rule overrides to suppress a specific failure. Triage the root cause instead. Suppression is only acceptable when explicitly requested.

See [configuration/eslint.config.ts](configuration/eslint.config.ts) for the complete rule set, and [configuration/lint/codebase-structure.json](configuration/lint/codebase-structure.json) for the folder and file placement rules — placement is a lint error here, not a preference.

### Nx Boundaries

`@nx/enforce-module-boundaries` derives import rules from the tags each project declares in its `project.json`. A violation fails `eslint`, not `typecheck`, so it surfaces later than you would expect — check these before adding a cross-project import.

- **`type:application` may only import `type:package` projects.** Applications never import each other.
- **`type:package` may never import a `type:application`.**
- **`framework:react` may not import `framework:nestjs`.**
- **No `domain:*` project may import a project of another domain.** A new domain tags each of its projects and joins the domain list in [configuration/eslint.config.ts](configuration/eslint.config.ts) and [configuration/ic-suite/codependix.config.ts](configuration/ic-suite/codependix.config.ts).
- **Each toolchain's packages form a strict layered graph** keyed on `name:*` tags, where every package declares exactly which siblings it may import. Read the `depConstraints` list in [configuration/eslint.config.ts](configuration/eslint.config.ts) before wiring a new dependency between them.

`@nx/dependency-checks` additionally requires that every imported package is declared in that project's own `package.json` — which is why a dependency goes in through `pnpm add --filter <project>` rather than a hand edit.

Cross-project imports use the workspace package name (`@codebase/observability`), never a relative path out of the project. Inside a project, prefer relative paths over path aliases.

### Size Limits

Hard ESLint errors on source files. Test files and `*.config.*` files are exempt.

| Limit                   | Max                 |
| ----------------------- | ------------------- |
| Lines per file          | 512                 |
| Lines per function      | 128                 |
| Statements per function | 16                  |
| Block nesting depth     | 4                   |
| Nested callbacks        | 3                   |
| Classes per file        | 1                   |
| Function parameters     | 3 — constructors 12 |
| Cyclomatic complexity   | 8 (warning)         |

When a file nears 512 lines, split it along the module file suffixes instead of raising the limit.

### Coverage Gates

- **Test coverage: 96%** for branches, functions, lines, and statements, from [configuration/typescript/vitest.config.ts](configuration/typescript/vitest.config.ts). New code needs tests in the same change.
- **Type coverage** is per project, declared as `typeCoverage.atLeast` in that project's `package.json` — most packages sit at 100 with `strict: true`; the workspace root requires 95. Passing `typecheck` proves nothing about this gate, so run both.
- **Compiled size** is per project, declared in that project's `codometer.config.ts` and gated by its `codometer-measure-build` target. A breach fails 👷 Build and names the project.
- **Comment budgets and directory ceilings** (8 entries, 12 levels) need no build, so ⏲️ Codometer Measure gates them first, through each project's `codometer-measure` target.

Lowering a threshold to make a change pass is not an option — fix the code.

## Toolchains

Five toolchains are developed and published from this repository, and they gate its own code. You are most likely to meet them as a failing check, so it is worth knowing which one is talking.

| Toolchain      | What it does                                                                                                                   | What fails a pull request                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `conformetry`  | Scaffolds projects, modules, and components from templates, then measures the generated instances back against those templates | `conformetry-validate`, in the 👔 Conformetry Validate check                                       |
| `codometer`    | Measures a directory — languages, declared conventions, compressed size — against the limits its configuration declares        | `codometer-measure` in ⏲️ Codometer Measure, `codometer-measure-build` (compiled size) in 👷 Build |
| `codependix`   | Exports Nx, NestJS module, and file-level import graphs, and judges them against declared boundary rules                       | the inferred per-project `codependix-measure` target, in the 🕸️ Codependix Measure check           |
| `callidescope` | Traces call stacks through injected dependencies and flags stacks that are too deep or callables that reach too widely         | the inferred per-project `callidescope-measure` target, in the 🔬 Callidescope Measure check       |
| `coinagerie`   | Collects the words a codebase uses and keeps a glossary of their definitions in step with the code                             | that project's `coinagerie-measure` target, in the 🪙 Coinagerie Measure check and the commit hook |

`callidescope`, `codependix`, `codometer`, and `coinagerie` share two commands. Their `<tool>-measure` targets are the checks above, and their `<tool>-compare` targets report what a branch changed, which CI posts as one pull request comment per tool.

Each is documented in its command-line package — [conformetry-cli](../projects/ic-suite/conformetry/conformetry-cli/README.md), [codometer-cli](../projects/ic-suite/codometer/codometer-cli/README.md), [codependix-cli](../projects/ic-suite/codependix/codependix-cli/README.md), [callidescope-cli](../projects/ic-suite/callidescope/callidescope-cli/README.md), [coinagerie-cli](../projects/ic-suite/coinagerie/coinagerie-cli/README.md) — and each has agent skills for the same three moments, which read just as well for a human: running it, configuring it, and acting on what it said (codependix adds a fourth, for reading a graph the repository already committed, and coinagerie a fourth, for writing a definition). They are the `conformetry-*`, `codometer-*`, `codependix-*`, `callidescope-*`, and `coinagerie-*` entries under [.agents/skills](../.agents/skills).

A glossary is judged as well as written. `coinagerie-measure` fails when the code uses a word the glossary does not list, and when the glossary lists a word the code no longer uses, so a pull request that adds a word, or removes its last use, has to bring its glossary along. `nx run <project>:coinagerie-compare` reports how a branch changed a project's words, and `nx run configuration:coinagerie-compare` those of every affected project. You do not edit the listing by hand: `nx run <project>:coinagerie-measure:write` adds a bare `- **word**:` bullet for a new word and drops the bullet and the definition of a stale one. Writing the definition is yours, with the `coinagerie-define` skill. A bare bullet passes the check, so an undefined word is a review matter and not a failure.

Conformetry is the one you should reach for deliberately rather than only meet as a failure: **generate rather than hand-craft**, because code written in a shape a template already describes starts life failing conformance. `nx g conformetry:` lists the generators, and `conformetry templates` describes what each one produces.

`callidescope-measure` and `codependix-measure` are not dependencies of `guard-code`, unlike the other per-project checks: each has a `write` configuration, and Nx forwards a configuration down `dependsOn`, so `guard-code --configuration=write` would publish reports from a branch. Name them yourself when running every check locally.

Every configuration these five read lives in [configuration/](../configuration), one file per toolchain, alongside per-project `codometer.config.ts` files that spread the shared object.

> ⚠️ **Each toolchain ships an `*-examples` package that contains code which is deliberately wrong** — a breaching limit, a `tsconfig.json` the compiler cannot parse, a stack eight frames deep, an instance missing an export. Each is the reproduction of a failure you will hit, and "fixing" one deletes the only place that behavior is demonstrated. Every examples package's `AGENTS.md` lists its own, and maps "the tool said X" to the example that reproduces X in about a second.

## Git Hooks (Husky)

Three Husky hooks enforce quality gates locally, from [configuration/repository/.husky/](../configuration/repository/.husky). **Never bypass them with `--no-verify`** — fix the underlying issue instead.

| Hook         | Trigger      | What it runs                                                                                                                          | Config                                                                     |
| ------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `pre-commit` | `git commit` | Commit signing configuration check, then **lint-staged**: format (`oxfmt`), lint (`oxlint`), and `typecheck` on the affected projects | [lint-staged.config.ts](../configuration/repository/lint-staged.config.ts) |
| `commit-msg` | `git commit` | **commitlint**: validates the Conventional Commits format                                                                             | [commitlint.config.ts](../configuration/repository/commitlint.config.ts)   |
| `pre-push`   | `git push`   | **validate-branch-name**, then a commit signature check over the pushed commits                                                       | [validate-branch-name.config.cjs](../validate-branch-name.config.cjs)      |

If a hook fails, the git operation is blocked until you fix the error. `pre-commit` writes its full output to `last-lint-staged-output.log`, which is where to look when the terminal output is truncated.

Everything else the full gate checks (`eslint`, `knip`, `fallow`, `dependency-cruiser`, `type-coverage`, spelling, markdown, `helm-lint`, `compose-config`, `callidescope-measure`, `codependix-measure`, `conformetry-validate`) runs only in the CI workflows, so a commit stays fast. To run it on your own machine instead, follow [Validating Locally](../.agents/skills/triage-integration/references/local-validation.md). The release commit made in CI runs the same fast set. `helm` and `docker compose` must be on your `PATH` for a local run (both dev containers install them); `compose-config` creates the gitignored root `.env` from `.env.default` when it is missing and never overwrites an existing one.

The `pre-commit` hook also queues its Nx runs behind a GNU `sem` semaphore shared by every worktree (three at a time, from `lint-staged.config.ts`), so agents committing together wait their turn instead of thrashing the CPUs; it runs them directly where `sem` is not installed or in CI. Each worktree has its own Nx cache, so a new one starts cold. The `pre-commit` hook and the `seed-session-nx-cache` session hook point Nx at a shared cache server on `127.0.0.1` (the `installation` project's `shared-nx-cache` command), which holds every task output any worktree on the machine has computed. To use it in your own terminal, run `eval "$(scripts/git/seed-session-nx-cache.sh env)"`. The server also reads through to a Linode Object Storage bucket, so a fresh worktree replays what CI already ran on `main`: `setup` creates a key for your machine with `linode-cli` (scoped to the bucket with `read_only`, because the CI secrets cannot be read back) and keeps it in `~/.config/codebase/nx-shared-cache-remote.env` with mode 600; run `nx run installation:start:remote-cache` to do just that step. Stop the running server once so the next session starts it with that file. The script reads the file and forces the server read-only whatever it says. A local machine never writes to the bucket, because its code has not been reviewed. In CI, `setup-codebase` starts the same server in every job: trusted runs (`main` and the merge queue) use the read-write key and `NX_SHARED_CACHE_REMOTE_WRITABLE`, pull requests use the read-only key. The bucket and both keys are declared in `infrastructure/terraform/modules/linode/main.tf`, and their GitHub secrets in `infrastructure/terraform/modules/github/main.tf`; the key's permission, not the server's flag, is what keeps a pull request from writing.

Both signing checks are run by Husky already — do not invoke `scripts/git/` signing scripts by hand in a normal commit or push.

## Working in a Git Worktree

Worktrees are the normal way to run several branches side by side here, and three traps are specific to this repository.

- **`pnpm-lock.yaml` goes dirty on its own.** `pnpm install` or `lint-code --write` rewrites the `projects/identity` entry, because a placeholder `package.json` is inconsistently present across checkouts. Revert the lockfile rather than trying to reconcile it.
- **Never run `git submodule update --init` for `projects/identity`.** That submodule is deliberately left uninitialized everywhere, locally and in CI. A `-` prefix in `git submodule status` is expected here, not broken.
- **The stash stack is shared with every other worktree.** A bare `git stash pop` can take someone else's work. Prefer a temporary commit, or `git stash push -u -m "<unique-tag>"` and `git stash apply <sha>`.

The branch name is not free-form in a worktree either — derive one from the tables below and validate it before creating anything, since an unvalidated branch cannot be pushed. If the branch already exists locally, attach a worktree to it rather than creating a second branch. See [using-git-worktrees](../.agents/skills/using-git-worktrees/SKILL.md).

## Branch Naming Guidelines

**Required format:** `<type>/<scope>-<description>` — all three parts required.

- **Type and scope** must be exact values from the [Types](#types) and [Scopes](#scopes) tables. An invented scope fails validation even when the branch name reads well.
- **Description** is kebab-case matching `[a-z0-9-]+` — no uppercase, underscores, dots, or extra slashes.

**Examples**: `feat/lexico-user-auth`, `fix/caelundas-timezone-bug`, `docs/documentation-contributing-guide`

Validate before pushing:

```bash
pnpm exec validate-branch-name -t "<branch-name>"
```

Only `main` is exempt. Automated prefixes are also accepted: `copilot/*`, `dependabot/*`, `jimmypaolini/copilot/*`, `renovate/*`. Both the pre-push hook and 🧑‍⚖️ Comply reject anything else, so an unvalidated branch wastes the push. See [checkout-branch](.agents/skills/checkout-branch/SKILL.md) for deriving a name and for renaming a branch that fails.

## Commit Guidelines

Format: `<type>(<scope>): <gitmoji> <subject>` — a single line, max 128 characters.

- **Type and scope** come from the tables below, both lowercase
- **Gitmoji required** as the first token of the subject
- Subject is lowercase, present-imperative (`add`, not `added` or `adds`), with no trailing period
- **Body and footer are forbidden**, except lines that are exactly `Co-authored-by:` or `Claude-Session:` trailers. Everything else belongs in the subject or the pull request description
- Never list multiple changes — summarize at a higher level, or split the commit

Common gitmojis: ✨ `feat` · 🐛 `fix` · 📝 `docs` · 🧪 `test` · ♻️ `refactor` · 🎨 `style` · ⚡️ `perf` · 🔧 `chore` · 👷 `ci` · 📦 `build` · ⏪ `revert`

**Breaking changes**: add `!` after the scope, or a `BREAKING CHANGE:` footer.

**Examples**:

```text
feat(lexico): ✨ add user profile page
fix(caelundas): 🐛 correct aspect angle calculation
docs(documentation): 📝 update contributing guide
feat(lexico)!: 💥 redesign authentication
```

Commits are validated by commitlint through Husky. See [commit-code](.agents/skills/commit-code/SKILL.md) for details.

### Types

<!-- types-start -->

| Type       | Description                                                                         |
| ---------- | ----------------------------------------------------------------------------------- |
| `feat`     | A new feature or capability that adds value for users                               |
| `fix`      | A bug fix that addresses a specific issue or problem                                |
| `docs`     | Documentation, AGENTS.md, SKILL.md, README, and planning files                      |
| `test`     | Adding or correcting unit, integration, or end-to-end tests                         |
| `refactor` | Code restructuring that neither fixes a bug nor adds a feature                      |
| `style`    | Formatting, whitespace, or code structure changes with no semantic effect           |
| `perf`     | A code change that improves performance (caching, query optimization, etc.)         |
| `chore`    | Housekeeping that doesn't modify src or test files (gitignore, editor config, etc.) |
| `ci`       | GitHub Actions workflows, composite actions, and CI/CD scripts                      |
| `build`    | Build system, Vite/Docker/Helm config, or external dependency integration           |
| `revert`   | Reverts a previous commit                                                           |

<!-- types-end -->

### Scopes

<!-- scopes-start -->

| Scope            | Description                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `ic-suite`       | Code measurement and validation toolchains and their shared conventions                                         |
| `affirmancy`     | NestJS CLI and Postgres schema that generate affirmations through OpenRouter                                    |
| `caelundas`      | Node.js CLI for astronomical calendar generation (NASA JPL ephemeris)                                           |
| `enumerrans`     | Number explorer: attributes of the positive integers through a core, CLI, database, API and web                 |
| `configuration`  | Workspace root config files (tsconfig, eslint, vitest, nx.json, etc.)                                           |
| `compliance`     | GitHub issue and pull request metadata, repository governance, and external resource policies                   |
| `conformetry`    | Code generator templates and validation tests for generated instances                                           |
| `persistence`    | Shared Postgres package: environment, TypeORM module, base entities, test harness, and migrations               |
| `interface`      | Shared GraphQL package: Relay helpers, entity-to-object types, client codegen, and test helpers                 |
| `dependencies`   | Dependency version changes (upgrades, additions, removals via pnpm)                                             |
| `deployment`     | Deployment CLI: the CI release steps                                                                            |
| `deployments`    | GitHub Actions workflows and CI/CD pipeline configuration                                                       |
| `documentation`  | Markdown docs, skills, planning files, and AGENTS.md files                                                      |
| `identity`       | Static GitHub profile README project (markdown and assets)                                                      |
| `inference`      | Shared OpenRouter inference module                                                                              |
| `infrastructure` | Helm charts, Terraform configs, and Kubernetes resources                                                        |
| `installation`   | Developer-machine setup: environment files, dependencies, shell config, software                                |
| `integration`    | CI plumbing: steps around a CI job (affected run, Nx task-cache database)                                       |
| `lexico`         | TanStack Start static Latin dictionary web app                                                                  |
| `presentation`   | Shared React/shadcn component library                                                                           |
| `processes`      | Shared Nest package that runs and manages commands and processes                                                |
| `lexico-db`      | Shared TypeORM entities and GraphQL types                                                                       |
| `lexico-cli`     | Data ingestion scripts for Lexico                                                                               |
| `meanderaw`      | Greek meander (key/fret) SVG generator CLI and the composable motif/modifier library it reads                   |
| `sempientor`     | Lexical gap discovery CLI for English morphological and phonotactic gaps                                        |
| `callidescope`   | Call stack tracing and linting CLI and its configuration and rendering packages                                 |
| `codependix`     | Dependency graph export CLI and its configuration and boundary-checking packages                                |
| `codometer`      | Code statistics measurement CLI and its configuration, diff, and rendering packages                             |
| `coinagerie`     | Codebase vocabulary CLI that lists the words a codebase uses and keeps a glossary of them in step with the code |
| `no-release`     | Escape hatch: suppress semantic-release for any commit type                                                     |
| `release`        | Version bumps and release commits generated by semantic-release                                                 |
| `reporting`      | Pull request change report generation and the packages that diff and render it                                  |
| `scripts`        | Shell and TypeScript scripts in scripts/ (sync, setup, utilities)                                               |
| `testing`        | Vitest configuration, shared test utilities, and coverage setup                                                 |

<!-- scopes-end -->

If a change spans scopes, list them comma-separated (`feat(lexico,logger): ...`) rather than reaching for an umbrella scope. A pull request title names **at most three scopes**, which keeps the header under the 128-character limit; 🧑‍⚖️ Comply Code rejects a fourth. Spanning scopes is no reason to split a pull request: keep each commit to one project or module and let the title name up to three of them, the ones that carry most of the work — see [Release Significance](#release-significance).

## Release Significance

This repository squash-merges using the pull request title, so **the title is the only thing semantic-release ever sees**. Every individual commit on the branch is discarded at squash time.

The release-significance check of `compliance pull-request` reads the branch's commits and fails the pull request when the title's type is **less** release-significant than the most significant commit on the branch, or when the title names none of the scopes its commits use.

**Practical effect:** pick the type and scope for the branch as a whole before you start committing, and keep every commit at or below that significance.

- A `feat` commit on a branch titled `chore` or `ci` fails the check — either retitle the pull request as `feat`, or move that commit to its own branch.
- Mixing `feat` and `fix` work is fine; title it `feat`, since `feat` outranks `fix`. Mixing only breaks when a later commit is _more_ significant than the type already chosen.

A branch that spans several projects is fine: title it at its most significant commit and list the scopes its commits need. Split a change where a part stands on its own, reviews more clearly apart, or must deploy before the code that depends on it, but never into its most atomic bits. See [Pull Request Size](../AGENTS.md#pull-request-size).

## Issues and Planning

Issues and specs live as GitHub issues in [Organizzolini/codebase](https://github.com/Organizzolini/codebase/issues). Blank issues are disabled, so a human-filed issue goes through the single template, whose Type and Scope dropdowns are kept in step with `configuration/repository/conventional.config.cjs` by the `integration:conventional-config` target:

```bash
gh issue create --template issue.yml
```

Issue titles follow the same `<type>(<scope>): <gitmoji> <subject>` convention as commits. Unlike a pull request title this is not enforced, so a quick backlog-idea title is a normal shape for an issue. Labels are the `type:*` and `scope:*` labels matching the title, one `source:*` label, and a triage label — `status:needs-triage`, `status:needs-info`, `status:ready-for-agent`, `status:ready-for-human`, or `wontfix`. Work in progress is not a label: it is the In Progress value of the board's Status field, set once implementation begins.

The Continuous Compliance workflow checks issue metadata on `opened`, `edited`, `labeled`, and `unlabeled`, and on `opened` first reconciles the labels a submitted form implies. It has its own README badge, and the same issue job also checks that every pull request closes or references an issue (see [Pull Request Process](#pull-request-process)), so a red badge there means an issue or a pull request missing its issue link.

Planned work is filed in three layers — a spec, one parent issue per pull request beneath it, and one sub-issue per planned commit beneath that:

```text
spec issue          the specification the work came from   (Issue Type: Feature or Bug)
└── parent issue    one per pull request                   (Issue Type: Task)
    └── sub-issue   one per planned commit                 (Issue Type: Task)
```

A GitHub Issue Type follows an issue's position: a root issue, with no parent, is a **Feature** or a **Bug**, and every sub-issue is a **Task**. The Continuous Compliance issue check fails an issue that breaks this, with the `gh issue edit --type` command that fixes it.

See [documentation/agents/issue-tracker.md](../documentation/agents/issue-tracker.md) for the full conventions.

## Pull Request Process

1. **Push and open**: `git push -u origin <branch>`, then `gh pr create` and fill in the template. Do not use `--fill` — it substitutes the commit message for the body and drops the four required headings
2. **Title** follows the commit format — `<type>(<scope>): <gitmoji> <subject>`, checked by the same commitlint configuration, so every commit rule applies. The scope list must name at least one scope its commits use, which is all Comply's release-significance check requires. Name the scope or two that best describe the change, so the squashed header stays short.
3. **Description** must contain all four headings from [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) verbatim — 🌰 Summary, 📝 Details, 🧪 Testing, 🔗 Related — each in its shape: Summary only a single paragraph of at most 48 words, Details only a bulleted list with one marker throughout and at most 512 words, Testing only an ordered list (a step may hold a code block), and Related opening with a `-` list, after which anything may follow. Comply runs `compliance pull-request` and fails on a missing or empty section, a section in the wrong shape or over its limit, or a template comment left unfilled. A pull request that changes what a person sees should also commit a screenshot, which is posted at the top of Testing automatically: see [screenshots.md](../.agents/skills/create-pull-request/references/screenshots.md)
4. **Issue link**: every pull request must close or reference a GitHub issue through GitHub's own link — `Closes #N` as the first bullet of 🔗 Related, or the Development sidebar. Continuous Compliance runs `compliance pull-request` on pull requests and in the merge queue, reading `gh pr view --json closingIssuesReferences`, so a plain `Related to #N` does not count. Pull requests opened by Dependabot or by a GitHub Actions workflow are exempt. Work with no issue gets one before the pull request opens — see the [link-issue skill](../.agents/skills/link-issue/SKILL.md)
5. **Labels and assignees** must agree with the title: exactly one `type:*` label matching the title's type, exactly the `scope:*` labels the title names and no extras, at least one assignee, and exactly one `source:*` label (`source:agent` or `source:human`) declaring who opened it. The `do-not-merge` label blocks the pull request while present
6. **Automated checks**: every check in [The Gates](#the-gates) must pass
7. **Code review**: requires `@JimmyPaolini` approval ([CODEOWNERS](.github/CODEOWNERS))
8. **Merge**: squash and merge, then delete the branch

Comply creates any label missing from the vocabulary when a pull request is opened or reopened, so a fresh pull request already has the labels it needs. That vocabulary lives in [configuration/repository/conventional.config.cjs](configuration/repository/conventional.config.cjs) and is never hard-coded elsewhere.

Merges go through a merge queue, and the check workflows run again on the queued merge commit — a pull request that was green on its own can still fail there once `main` has moved underneath it.

To avoid release-significance failures in a pull request that spans scopes, keep each commit to one project or module, name at least one scope the commits use in the title, and at most three (`type(scope-a,scope-b): …`), and title it at the most significant commit. Split into separate pull requests only when the work must deploy in stages or the user asks.

A pull request with merge conflicts runs almost none of these workflows — a short list of green checks means nothing was validated. Resolve conflicts before reading the checks as a pass.

See [create-pull-request](.agents/skills/create-pull-request/SKILL.md) for the full workflow, creating and updating alike, and [ship-changes](.agents/skills/ship-changes/SKILL.md) for taking a reviewed pull request to `main`.

## Release Process

Releases operate at two distinct tiers:

1. **Workspace Root (Repository)**: Uses [semantic-release](https://semantic-release.gitbook.io/), fully automated on merge to `main` by the 🦸 Continuous Deployment workflow (`push-releases` target). Versioning is fixed — the whole codebase shares one version — and nothing is published to a package registry.
2. **IC-Suite Packages (Publishable Packages)**: Uses [Nx Release](https://nx.dev/features/manage-releases) to independently version and publish the 30 publishable packages across the five toolchains (`callidescope`, `codependix`, `codometer`, `coinagerie`, `conformetry`). Each package is versioned from its own commit history, and upstream bumps automatically cascade patch bumps to internal dependents. The 10 unpublished packages (`*-agents` and `*-examples` across the five suites) are explicitly excluded in `nx.json` (`release.projects`) in addition to their private manifest flags.

**Version bumps**, from `releaseRules` in [release.config.cjs](../configuration/repository/release.config.cjs) for the codebase and `release.conventionalCommits` in [nx.json](../nx.json) for each package a commit touches:

| Type                                                                      | Codebase | IC-suite package              |
| ------------------------------------------------------------------------- | -------- | ----------------------------- |
| Any breaking change — `!` after the scope, or a `BREAKING CHANGE:` footer | Major    | Minor while `0.x`, then major |
| `feat`                                                                    | Minor    | Patch while `0.x`, then minor |
| `fix`, `perf`, `refactor`, `build`                                        | Patch    | Patch                         |
| `ci`, `revert`                                                            | Patch    | None                          |
| `docs`, `style`, `test`, `chore`                                          | None     | None                          |
| Any type with the `no-release` scope                                      | None     | As its type                   |

**Workflow**: merge to `main` → Nx and semantic-release analyze the squashed commit and write the next versions and changelogs → every image is built and pushed, and its tag written into the Helm values file that names it → all of it goes into one release commit → the merged commit gets its tags and the GitHub release → the packages are published → the release commit lands on `main` once the merge queue is empty. Each merge is released in turn, and a newer merge never stops a release. Images are pushed before the release commit exists, so Argo CD only ever syncs to images that exist; a failed build or push fails the release before it tags anything.

**Test locally:**

```bash
# Preview workspace root semantic-release
pnpm semantic-release:dry-run

# Preview IC-suite package releases and versions
pnpm exec nx release --dry-run
pnpm exec nx release version --dry-run
```

Never hand-edit `CHANGELOG.md` or bump a version manually. A green Continuous Deployment run does not by itself mean a release happened — most runs are correctly no-ops.

## Code Ownership

All files are owned by `@JimmyPaolini` (see [.github/CODEOWNERS](.github/CODEOWNERS)).

Pull requests require owner approval before merging.

## Environment Variables

Each project ships a `.env.default` template with safe placeholder values. The installation project's `environment-files` command copies each to `.env` during setup and never overwrites an existing one. To do it by hand, copy `.env.default` to `.env` in the directory you need and fill in the values.

### Root (`.env.default`)

| Variable                              | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| `GH_TOKEN` / `GITHUB_TOKEN`           | GitHub token for `gh`, release automation, and agent sessions       |
| `CODEBASE_ENVIRONMENT`                | Environment: `local`, `devcontainer-local`, or `devcontainer-cloud` |
| `LOCAL_WORKSPACE_FOLDER`              | Workspace path, appended by setup for `docker-compose` mounts       |
| `OLLAMA_HOST`                         | Ollama server URL (default: `http://localhost:11434`)               |
| `SEARXNG_HOST`                        | SearxNG server URL (default: `http://localhost:8889`)               |
| `POSTGRES_HOST` / `POSTGRES_PORT`     | Local PostgreSQL connection target (`localhost`, `5432`)            |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | Local PostgreSQL credentials (`postgres` / `postgres`)              |
| `POSTGRES_DB`                         | Local PostgreSQL database name (`postgres`)                         |
| `TF_VAR_linode_token`                 | Linode API token for Terraform provisioning                         |

### caelundas-cli (`projects/caelundas/caelundas-cli/.env.default`)

| Variable     | Default      | Purpose                                       |
| ------------ | ------------ | --------------------------------------------- |
| `LATITUDE`   | `39.949309`  | Observer latitude for ephemeris calculations  |
| `LONGITUDE`  | `-75.17169`  | Observer longitude for ephemeris calculations |
| `START_DATE` | `2026-07-01` | Calculation start date (YYYY-MM-DD)           |
| `END_DATE`   | `2026-07-31` | Calculation end date (YYYY-MM-DD)             |

Other projects ship their own templates; read the `.env.default` beside the project you are working on.

## Dependency Update Workflow

The 🧑‍🚒 Upgrade Dependencies workflow runs weekly and opens a reviewable pull request with dependency bumps and refreshed agent skills. To check or update by hand:

```bash
pnpm outdated
```

```bash
pnpm update
```

Add a dependency through the package manager so the manifest and lockfile stay in step — `@nx/dependency-checks` fails lint when an imported package is missing from its project's `package.json`:

```bash
pnpm add --filter <project> <package>
```

```bash
pnpm add -w <package>
```

## Additional Resources

- [AGENTS.md](../AGENTS.md) — the full conventions reference, mirrored to `.claude/CLAUDE.md` and `.github/copilot-instructions.md`
- [documentation/openwiki/quickstart.md](../documentation/openwiki/quickstart.md) — generated code documentation
- [.agents/skills](../.agents/skills) — agent skills, the canonical source for every agent entrypoint
- [Commit Messages Guide](../.agents/skills/commit-code/SKILL.md)
- [Code Validation Guide](../.agents/skills/triage-integration/references/local-validation.md)
- [Semantic Release Config](../configuration/repository/release.config.cjs)
- [GitHub Actions Workflows](./workflows)
- [Gitmoji Reference](https://gitmoji.dev)
- [Nx Documentation](https://nx.dev)
- [Conventional Commits](https://www.conventionalcommits.org/)

## Getting Help

- **Issues:** [GitHub Issues](https://github.com/Organizzolini/codebase/issues)
- **Discussions:** [GitHub Discussions](https://github.com/Organizzolini/codebase/discussions)
- **Security:** [SECURITY.md](SECURITY.md)
- **Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- **Owner:** [@JimmyPaolini](https://github.com/JimmyPaolini)

## License

MIT License. Copyright (c) Jimmy Paolini.
