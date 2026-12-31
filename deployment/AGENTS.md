# deployment

**Purpose**: The release pipeline of Continuous Deployment, the start of ingestion and copy Jobs in the cluster, and the growth of its Postgres volume, as tested commands. The Nx task-cache and affected-run steps live in the `integration` project. Commands only compute and print and set an exit code; services hold the logic behind injected file-system and process wrappers.

## Commands

Commands read their inputs from the environment, as the workflows and composite
actions set them, print what they decide, and set the exit code. Anything that
runs a child process goes through `ExecutionService` from
`@codebase/processes`, so a test replaces one class with its fake.

| Command            | Module                                                               | Called from                                                            |
| ------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `version-packages` | `src/modules/version-packages`                                       | 🏷️ Version Packages in Continuous Deployment                           |
| `push-images`      | `src/modules/push-images`                                            | 🐳 Push Images in Continuous Deployment, before 🔏 Attest Images       |
| `tag-codebase`     | `src/modules/tag-codebase`                                           | 🔖 Tag Codebase in Continuous Deployment                               |
| `tag-packages`     | `src/modules/tag-packages`                                           | 🔖 Tag Packages in Continuous Deployment, and `version-packages` first |
| `publish-packages` | `src/modules/release-group/modules/publish-packages`                 | 📦 Publish Packages in Continuous Deployment                           |
| `link-packages`    | `src/modules/release-group/modules/link-packages`                    | 🔗 Link Packages in Continuous Deployment                              |
| `land-commit`      | `src/modules/land-commit`                                            | 🛬 Land Reports in Continuous Reporting                                |
| `ingest-data`      | `src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data` | The `<project>-cli` workflows, and people                              |
| `copy-data`        | `src/modules/helm-releases/modules/cluster-jobs/modules/copy-data`   | The `copy-data` workflow, and people                                   |
| `grow-volume`      | `src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume` | The `grow-volume` workflow, and people                                 |
| `helm-lint`        | `src/modules/helm-releases/modules/helm-lint`                        | The `helm-lint` target of this project                                 |
| `helm-render`      | `src/modules/helm-releases/modules/helm-render`                      | The `helm-render` target of this project, with `--directory`           |

`src/modules/helm-releases/modules/cluster-jobs` renders a project's Job from the `kubernetes-job` chart, removes the finished one by its uid, and creates it; [Ingest and Copy Data in the Cluster](../infrastructure/README.md#ingest-and-copy-data-in-the-cluster) shows how to use it. `grow-volume` asks it which Jobs run before it stops Postgres; [Grow the volume](../infrastructure/AGENTS.md#postgres-runbooks) is its runbook.

`src/modules/helm-releases` holds the discovery of every Helm release that both helm commands share, and
Child processes run through `@codebase/processes`: `execute` captures the output,
`executeAsync` does so without blocking, `output: "inherit"` streams it, and
`output: { file }` writes it to a file byte for byte. `ExecutionService.stderrOf`
keeps the reason a command never ran in the message a caller prints, and its
`describeError` and `requireVariable` word what a step threw and what it needs set.
`src/modules/push-images/modules/image-inputs` says whether the files a `docker` target declares as `inputs` changed since the deployed image was built, so `push-images` keeps that image's tag while they have not.
`src/modules/version-packages/modules/image-build-files` patch-bumps the images whose shared build files changed, which Nx cannot see, at the end of `version-packages`. `src/modules/release-group` reads the Nx release
group and runs registry calls six at a time; `src/modules/main-tip` notices when
`main` moved during a release run and sets `RELEASE_SUPERSEDED`, which every
later release step skips on. `tag-codebase` also waits there for the merge queue to
empty, since its commit on `main` would restart every queued group. `land-commit` waits for
the queue and for the release of `main`'s tip, which its commit would otherwise stop.

### Helm Targets

`helm-lint` and `helm-render` run the commands of the same names over every
chart (in `infrastructure/helm` or a project's own `infrastructure/helm`) and every
project's `infrastructure/helm-values.yaml` (released as `<chart>-<project>` over
the chart its `chart` key names), and `helm-test` runs the helm-unittest suites
of those charts. They are the renderings and lint the
`integration` project's `kubeconform`, `kube-linter`, and `pluto`, and
`integration:trivy-config`, read from `dist/deployment/helm-render`.

### Release Steps

The release job of `.github/workflows/continuous-deployment.yml` runs the
release commands, `version-packages` to `link-packages`, in the table's order, with semantic-release (`tag-codebase`)
between versioning and tagging: its release commit carries both the codebase's
version and the packages' versions, so a release adds one commit to `main`.
[`documentation/release-process.md`](documentation/release-process.md) describes each step.

All are safe to re-run: Nx versions only what changed since each package's
last tag, tagging skips a tag that exists, pnpm skips a version npm already has,
and so does the mirror for GitHub Packages and the link for a tarball with a
storage record.

Setting `NPM_REGISTRY` to anything but npmjs.org makes a run a rehearsal:
`publish-packages` drops `--provenance` and refuses to start while
`GITHUB_PACKAGES_REGISTRY` still names GitHub or any group package keeps a
`publishConfig.registry` of its own (which beats `--registry`), and
`link-packages` lists the tarballs to attest but makes no `gh api` call. A
rehearsal against the local Verdaccio registry (`configuration:local-registry`)
still needs a scratch `HOME` and npm user config, since the publish
step appends its tokens to `~/.npmrc`; follow the `publish-release` skill's
rehearsal guide, and version the packages plainly rather than as prereleases,
which `npm publish` refuses to mirror without a tag.

Unlike the `integration` commands, the release services print as they go rather than
returning a result for the command to print: they replace shell steps whose
log is read live in CI, and the registry steps print each package's lines
whole, in order, as its parallel call finishes.

Run one locally with `nx run deployment:start:<command>`, setting the
variables it reads (`TARGET`, `NX_BASE`, `NX_HEAD`, and so on).

A command needs the installed dependencies, so a step that must run before the
install cannot live here. The Nx steps that run right after the install are the
`integration` project's.
