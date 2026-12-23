import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The tool that reads the cluster's kubeconfig. */
export const LINODE_CLI = "linode-cli";

/** The cluster's label, as `infrastructure/terraform/organizzolini` names it. */
export const CLUSTER_LABEL = "organizzolini";

/** Where the kubeconfig lives under the workspace; git ignores `.kube`. */
export const KUBECONFIG_FILE = ".kube/config";

/** The variable a cloud session is given: a read-only kubeconfig, in base64. */
export const CLUSTER_READER_KUBECONFIG_VARIABLE = "CLUSTER_READER_KUBECONFIG";

/** The parts a kubeconfig must have to reach a cluster. */
export const givenKubeconfigSchema = z.object({
  clusters: z.array(z.looseObject({})).min(1),
  users: z.array(z.looseObject({})).min(1),
});

/** What `linode-cli lke clusters-list --json` prints, kept to what is read. */
export const clustersResponseSchema = z.array(
  z.object({ id: z.number(), label: z.string() }),
);

/** What `linode-cli lke kubeconfig-view --json` prints: the base64 kubeconfig, in a list. */
export const kubeconfigResponseSchema = z
  .array(z.object({ kubeconfig: z.string().min(1) }))
  .min(1);

export const LINODE_CLI_MISSING_MESSAGE =
  "ℹ️  Skipping the kubeconfig: linode-cli is not installed. Run the software step, then `linode-cli configure`, then this again.";

export const CLUSTER_NOT_FOUND_MESSAGE = `⚠️  Skipping the kubeconfig: linode-cli lists no cluster labelled ${CLUSTER_LABEL}.`;

export const NOT_A_KUBECONFIG_MESSAGE =
  "⚠️  Skipping the kubeconfig: linode-cli printed something that is not a kubeconfig.";

export const INVALID_GIVEN_KUBECONFIG_MESSAGE = `⚠️  Skipping the kubeconfig: ${CLUSTER_READER_KUBECONFIG_VARIABLE} is not a kubeconfig in base64.`;

/** Warns that a refused value leaves the earlier file in use. */
export const oldKubeconfigMessage = (file: string): string =>
  `⚠️  The old ${file} is still there, and is what gets used.`;

/** Tells the person a linode-cli call failed, and why. */
export const linodeFailedMessage = (output: string): string =>
  `⚠️  Skipping the kubeconfig: linode-cli could not read the cluster.\n${output.trim()}`;

/** Tells the person the machine already has a kubeconfig. */
export const alreadyConfiguredMessage = (file: string): string =>
  `👍 The kubeconfig is already in ${file}; delete it to download a fresh one`;

/** Tells the person where the kubeconfig went, without printing it. */
export const kubeconfigCreatedMessage = (file: string): string =>
  `✅ Downloaded the ${CLUSTER_LABEL} kubeconfig to ${file}; the devcontainers and VS Code already point at it`;

/** Tells the person where the variable's kubeconfig is, without printing it. */
export const givenKubeconfigMessage = (file: string): string =>
  `✅ ${file} holds the kubeconfig from ${CLUSTER_READER_KUBECONFIG_VARIABLE}`;
