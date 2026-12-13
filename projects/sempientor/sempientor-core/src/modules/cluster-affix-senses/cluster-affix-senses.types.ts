// 🏷️ Types

import type { clusterAffixSensesInputSchema } from "./cluster-affix-senses.constants";
import type { z } from "zod";

/** What one affix's clustering did. */
export interface AffixClustering {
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

  /** The morpheme row. */
  readonly morphemeId: string;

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
  /** The word the occurrence is in. */
  readonly wordId: string;

  /** The word morpheme row, the affix's place in a split. */
  readonly wordMorphemeId: string;
}

/** An occurrence and the word sense that placed it. */
export interface Assignment {
  readonly wordMorphemeId: string;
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
  readonly wordId: string;
  readonly wordMorphemeId: string;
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

/** A planned cluster with the definition written for it, if any. */
export interface DefinedCluster extends PlannedCluster {
  readonly definition: SenseDefinition | undefined;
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
  readonly wordMorphemeIds: string[];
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

/** A word split on the morpheme, with the stem and base word its split leaves. */
export interface MorphemeOccurrence extends AffixOccurrence {
  /** The part of speech of the base word, null if the split has none. */
  readonly basePartOfSpeech: null | string;

  /** The word's spelling without the morpheme. */
  readonly stem: string;

  /** The word spelled as the stem, null if there is none. */
  readonly stemWordId: null | string;
}

/** What clustering one morpheme decided, before anything is written. */
export interface MorphemePlan {
  readonly morpheme: MorphemeReference;
  readonly occurrences: readonly MorphemeOccurrence[];
  readonly planned: readonly PlannedCluster[];

  /** The summary of the clustering; `unchangedClusters` is filled by the write. */
  readonly stats: AffixClustering;
}

/** A morpheme to cluster. */
export interface MorphemeReference {
  readonly form: string;
  readonly id: string;
  readonly kind: string;
  readonly wordCount: number;
}

/** A cluster set against the stored senses: kept in place or new. */
export interface PlannedCluster {
  readonly cluster: InducedCluster;

  /** The stored sense of identical members, if there is one. */
  readonly kept: StoredSense | undefined;

  /** The base parts of speech its members select, by share. */
  readonly partsOfSpeech: string[];

  /** Place of the sense among the morpheme's senses. */
  readonly position: number;

  /** Its members' word morpheme ids, which identify it. */
  readonly signature: string;
}

/** A model's definition of a sense, with what wrote it. */
export interface SenseDefinition {
  readonly definition: string;
  readonly model: string;
  readonly version: string;
}

/** A sense a morpheme already has, and the word morphemes it holds. */
export interface StoredSense {
  /** Whether the sense has a definition. */
  readonly defined: boolean;

  readonly id: string;
  readonly position: number;
  readonly wordMorphemeIds: string[];
}

/** What a write is given: the definitions by cluster signature, and whether to replace existing ones. */
export interface WriteOptions {
  readonly definitions: ReadonlyMap<string, SenseDefinition>;
  readonly force: boolean;
}

/** What a write did: the clustering, and how many definitions it stored. */
export interface WrittenPlan {
  readonly clustering: AffixClustering;
  readonly definitionsWritten: number;
}
