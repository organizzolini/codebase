import type {
  clustersResponseSchema,
  kubeconfigResponseSchema,
} from "./kubeconfig.constants";
import type { z } from "zod";

// 🏷️ Types

/** The clusters `linode-cli` listed. */
export type ClustersResponse = z.infer<typeof clustersResponseSchema>;

/** The kubeconfig `linode-cli` printed for one cluster. */
export type KubeconfigResponse = z.infer<typeof kubeconfigResponseSchema>;
