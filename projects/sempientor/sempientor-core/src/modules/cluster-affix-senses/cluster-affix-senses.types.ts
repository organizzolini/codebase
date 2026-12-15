// 🏷️ Types

import type { clusterAffixSensesInputSchema } from "./cluster-affix-senses.constants";
import type { z } from "zod";

/** What one affix's clustering did. */
export interface AffixClustering {
  /** The affix row. */
  readonly affixId: string;

  /** Occurrences placed in a sense. */
  readonly assignedWords: number;

  /** Senses the affix has after the run. */
  readonly clusters: number;

  /** Clusters dropped for too few assigned words. */
  readonly droppedForAssignment: number;

  /** Clusters dropped for holding too few words. */
  readonly droppedForWords: number;

  /** The model whose embeddings were compared, null if none exists. */
  readonly embeddingModel: null | string;

  /** The affix's spelling, without hyphens. */
  readonly form: string;

  /** The affix's kind of position. */
  readonly kind: string;

  /** Embedded senses in no sense, too few words or no occurrence. */
  readonly outlierSenses: number;

  /** Embedded senses of its words that were clustered. */
  readonly sensesClustered: number;

  /** True when nothing was changed; `skipReason` says why. */
  readonly skipped: boolean;

  /** Why the affix was skipped, null if it was not. */
  readonly skipReason: "mixed-embeddings" | "no-embedded-senses" | null;

  /** Occurrences left out: no embedded sense, or no kept cluster. */
  readonly unassignedWords: number;

  /** Stored senses an identical cluster kept, with their definitions. */
  readonly unchangedClusters: number;
}

/** An occurrence of the affix in a word. */
export interface AffixOccurrence {
  /** The word affix row. */
  readonly wordAffixId: string;

  /** The word the occurrence is in. */
  readonly wordId: string;
}

/** An occurrence and the word sense that placed it. */
export interface Assignment {
  readonly wordAffixId: string;
  readonly wordSenseId: string;
}

/** A cluster's summed unit vectors and that sum's length. */
export interface Centroid {
  readonly label: number;
  readonly length: number;
  readonly sum: number[];
}

/** A run's input after its checks, defaults filled. */
export type CheckedClusterAffixSensesInput = z.output<
  typeof clusterAffixSensesInputSchema
>;

/** The cluster and word sense chosen for an occurrence. */
export interface Choice {
  readonly index: number | undefined;
  readonly senseId?: string;
  readonly wordAffixId: string;
  readonly wordId: string;
}

/** What a clustering run may be told. */
export type ClusterAffixSensesInput = z.input<
  typeof clusterAffixSensesInputSchema
>;

/** What a run did, with one entry per affix it clustered. */
export interface ClusterAffixSensesSummary {
  /** The affixes in the order they were clustered. */
  readonly affixes: AffixClustering[];
}

/** The cosine to join at and the fewest words in a sense. */
export interface ClusterOptions {
  readonly minimumWords: number;
  readonly threshold: number;
}

/** An embedded sense of a word, as clustering reads it. */
export interface EmbeddedSense {
  /** Place of the sense among its word's senses. */
  readonly position: number;

  /** The sense row. */
  readonly senseId: string;

  /** The leading slice of the embedding. */
  readonly vector: readonly number[];

  /** The word the sense belongs to. */
  readonly wordId: string;
}

/** One kept cluster: its senses, and the occurrences assigned to it. */
export interface InducedCluster {
  /** Each occurrence with the word sense that placed it, by occurrence id. */
  readonly assignments: Assignment[];

  /** The embedded senses in the cluster. */
  readonly senses: readonly EmbeddedSense[];

  /** Occurrence ids in ascending order. */
  readonly wordAffixIds: string[];
}

/** The kept clusters in position order, and what fell outside them. */
export interface InducedClusters {
  readonly clusters: InducedCluster[];

  /** Clusters dropped because too few words were assigned to them. */
  readonly droppedForAssignment: number;

  /** Clusters dropped before assignment for holding too few words. */
  readonly droppedForWords: number;

  readonly outlierSenses: number;
  readonly unassignedWords: number;
}

/** A unit vector and the cluster it belongs to. */
export interface LabelledVector {
  readonly label: number;
  readonly unit: readonly number[];
}

/** Live clusters, their pairwise cosines, and each one's nearest higher-labelled partner. */
export interface MergeState {
  readonly alive: boolean[];
  readonly centroids: Centroid[];
  readonly nearest: (number | undefined)[];
  readonly similarities: Float64Array;
}

/** What a rewrite keeps, moves and writes, decided before any statement runs. */
export interface RewritePlan {
  /** The occurrences of the kept senses, each with the word sense that placed it. */
  readonly assignments: Assignment[];

  /** Clusters that match no stored sense, at their new positions. */
  readonly fresh: { cluster: InducedCluster; position: number }[];

  /** Ids of the stored senses the clusters keep. */
  readonly keptIds: string[];

  /** Kept senses whose position changes. */
  readonly moving: { id: string; position: number }[];
}

/** A sense an affix already has, and the word affixes it holds. */
export interface StoredSense {
  readonly id: string;
  readonly position: number;
  readonly wordAffixIds: string[];
}
