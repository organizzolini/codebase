import { Injectable } from "@nestjs/common";

import { induceClusters, planClusters } from "./plan-clusters.utilities";

import type {
  AffixOccurrence,
  ClusterOptions,
  EmbeddedSense,
  InducedCluster,
  InducedClusters,
  MorphemeOccurrence,
  PlannedCluster,
  StoredSense,
} from "../../cluster-affix-senses.types";

/**
 * Induces cosine sense clusters for an affix and plans how induced clusters map
 * onto stored morpheme senses by member signature.
 */
@Injectable()
export class PlanClustersService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Clusters senses and assigns each occurrence to one cluster of enough assigned words. */
  induceClusters(
    senses: readonly EmbeddedSense[],
    occurrences: readonly AffixOccurrence[],
    options: ClusterOptions,
  ): InducedClusters {
    return induceClusters(senses, occurrences, options);
  }

  /** Reconciles induced clusters against stored senses by member signature, keeping matching senses. */
  planClusters(
    clusters: readonly InducedCluster[],
    stored: readonly StoredSense[],
    occurrences: readonly MorphemeOccurrence[],
  ): PlannedCluster[] {
    return planClusters(clusters, stored, occurrences);
  }
}
