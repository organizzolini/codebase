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

/** Reports a released image the registry already holds. */
export const skippedMessage = (reference: string): string =>
  `⏭️ ${reference} is already pushed`;

/** Reports an image a dry run would push. */
export const dryRunPushMessage = (reference: string): string =>
  `🌵 Dry run, would push ${reference}`;

/** How many times a pushed image's digest is read in all. */
export const DIGEST_ATTEMPTS = 4;

/** Seconds between digest reads, as the registry can trail a push. */
export const DIGEST_RETRY_DELAY = 5;

/** Reports a digest the registry would not give, and why. */
export const noDigestMessage = (reference: string, reason: string): string =>
  `❌ Cannot read the digest of ${reference}${reason === "" ? "" : `: ${reason}`}`;

/** Follows a failed digest read with when it is tried again. */
export const retryingDigestMessage = (failure: string): string =>
  `${failure}\n🔁 Trying again in ${String(DIGEST_RETRY_DELAY)}s`;

/** Every project-owned Helm values file, which semantic-release also commits. */
export const VALUES_GLOB = "projects/*/*/infrastructure/helm-values.yaml";

/** The tag of a project whose release builds and pushes its image. */
export const IMAGE_PROJECT_TAG = "container:image";

/** The part of a `project.json` this command reads. */
export const projectSchema = z.looseObject({
  tags: z.array(z.string()).default([]),
});

/** Where this repository's images live. */
export const IMAGE_REPOSITORY_PREFIX = "ghcr.io/organizzolini/";

/** Reports a version that cannot be a release's. */
export const invalidVersionMessage = (version: string): string =>
  `❌ "${version}" is not a release version`;

/** Reports a workspace whose values files name no image. */
export const NO_IMAGES_MESSAGE = `❌ No Helm values file sets image.repository under ${IMAGE_REPOSITORY_PREFIX}`;
