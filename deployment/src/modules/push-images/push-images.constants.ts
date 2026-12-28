import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a release version looks like. */
export const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[\w.\-]+)?$/v;

/** The pushed images' digests, written under `RUNNER_TEMP` for attestation. */
export const IMAGE_SUBJECTS_FILE = "image-attestation-subjects.txt";

/** The step output that tells the attestation step an image was pushed. */
export const ATTEST_IMAGES_OUTPUT_LINE = "attest-images=true\n";

/** The Nx call that builds and pushes one image. */
export const pushArguments = (name: string): string[] => [
  "exec",
  "nx",
  "run",
  `${name}:docker:push`,
];

/** How many images are pushed at once, on the runner's four cores. */
export const PARALLEL_PUSHES = 3;

/** Reports an image whose push has started. */
export const pushingMessage = (reference: string): string =>
  `🐳 Pushing ${reference}`;

/** Reports a released image the registry already holds. */
export const skippedMessage = (reference: string): string =>
  `⏭️ ${reference} is already pushed`;

/** Reports an image a dry run would push. */
export const dryRunPushMessage = (reference: string): string =>
  `🌵 Dry run, would push ${reference}`;

/** How many times an image is read from the registry in all. */
export const READ_ATTEMPTS = 4;

/** Seconds between reads, as the registry can trail a push. */
export const READ_RETRY_DELAY = 5;

/** Reports something the registry would not give, and why. */
export const unreadableMessage = (
  subject: string,
  reference: string,
  reason: string,
): string =>
  `❌ Cannot read the ${subject} of ${reference}${reason === "" ? "" : `: ${reason}`}`;

/** Follows a failed registry read with when it is tried again. */
export const retryingDigestMessage = (failure: string): string =>
  `${failure}\n🔁 Trying again in ${String(READ_RETRY_DELAY)}s`;

/** Every project-owned Helm values file, which semantic-release also commits. */
export const VALUES_GLOB = "projects/*/*/infrastructure/helm-values.yaml";

/** The tag of a project whose release builds and pushes its image. */
export const IMAGE_PROJECT_TAG = "container:image";

/** A values file's image, both fields safe on a command line. */
export const valuesSchema = z.looseObject({
  image: z.looseObject({
    repository: z
      .string()
      .regex(/^ghcr\.io\/organizzolini\/[a-z\d]+(?:[._\-][a-z\d]+)*$/v),
    tag: z
      .string()
      .regex(/^(?:\w[\w.\-]{0,127})?$/v)
      .nullish(),
  }),
});

/** Reports a values file whose image cannot go on a command line. */
export const invalidImageMessage = (file: string, field: string): string =>
  `❌ ${file}: ${field} is not one a command line can take`;

/** The part of a `project.json` this command reads. */
export const projectSchema = z.looseObject({
  tags: z.array(z.string()).default([]),
  targets: z
    .looseObject({
      docker: z
        .looseObject({
          inputs: z
            .array(z.string().regex(/^\{(?:projectRoot|workspaceRoot)\}\//v))
            .default([]),
        })
        .optional(),
    })
    .optional(),
});

/** The `imagetools` template for the commit an image was built from. */
export const IMAGE_REVISION_FORMAT =
  '{{index .Image.Config.Labels "org.opencontainers.image.revision"}}';

/** A commit id. */
export const REVISION_PATTERN = /^[\da-f]{40}$/v;

/** Reports an image kept because nothing that goes into it changed. */
export const keptMessage = (reference: string): string =>
  `⏭️ ${reference} was built from the same inputs; keeping its tag`;

/** Where this repository's images live. */
export const IMAGE_REPOSITORY_PREFIX = "ghcr.io/organizzolini/";

/** Reports a version that cannot be a release's. */
export const invalidVersionMessage = (version: string): string =>
  `❌ "${version}" is not a release version`;

/** Reports a workspace whose values files name no image. */
export const NO_IMAGES_MESSAGE = `❌ No Helm values file sets image.repository under ${IMAGE_REPOSITORY_PREFIX}`;
