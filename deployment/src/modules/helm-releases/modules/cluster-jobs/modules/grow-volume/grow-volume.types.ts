// 🏷️ Types

/** Options `grow-volume` receives. */
export interface GrowVolumeOptions {
  dryRun?: boolean;
}

/** The volume Postgres keeps its data on, sizes in GiB. */
export interface PostgresVolume {
  /** The size the claim last reached, as Kubernetes recorded it. */
  capacity: number;
  /** The size of the filesystem, as Postgres sees it. */
  filesystem: number;
  /** The claim's name, which its Postgres pod shares. */
  name: string;
  /** The PersistentVolume behind the claim. */
  persistentVolume: string;
  /** The size Argo CD applied. */
  requested: number;
}
