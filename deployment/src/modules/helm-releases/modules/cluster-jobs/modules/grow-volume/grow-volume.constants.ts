import { z } from "zod";

import type { PostgresVolume } from "./grow-volume.types";

// 🔐 Private Constants

/** A size in whole GiB, the only kind the chart and Linode both use. */
const sizeSchema = z
  .string()
  .regex(/^\d+Gi$/u, "a volume's size must be in whole Gi, such as 96Gi")
  .transform((size) => Number.parseInt(size, 10));

/** How much of its volume a filesystem fills at least: ext4 keeps the rest for itself. */
const FILESYSTEM_SHARE = 0.95;

/** The phases a backup ends in. */
const FINISHED_BACKUP_PHASES = new Set([
  "completed",
  "failed",
  "invalid backup definition",
]);

/** How to start Postgres by hand. */
const START_HINT = `Start it with \`kubectl annotate cluster postgres -n organizzolini --overwrite cnpg.io/hibernation=off\`.`;

// 🔑 Public Constants

/** Where the shared Postgres cluster lives. */
export const NAMESPACE = "organizzolini";

/** The CloudNativePG `Cluster`, by its full resource name. */
export const CLUSTER = "clusters.postgresql.cnpg.io/postgres";

/** Picks the claims that hold Postgres data. */
export const CLAIM_SELECTOR =
  "cnpg.io/cluster=postgres,cnpg.io/pvcRole=PG_DATA";

/** Prints the size of the data's filesystem, in bytes, below a heading. */
export const FILESYSTEM_COMMAND = [
  "df",
  "--block-size=1",
  "--output=size",
  "/var/lib/postgresql/data",
] as const;

/** Names the work a restart would roll back, on one line, or prints nothing. */
export const TRANSACTIONS_QUERY =
  "select string_agg(format('%s in %s for %s', usename, datname, date_trunc('second', now() - xact_start)), ', ') from pg_stat_activity where backend_type in ('client backend', 'pg_cron') and xact_start < now() - interval '1 minute'";

/** How long each step may take before the run gives up on it. */
export const TIMEOUTS = {
  /** Linode releasing the volume. */
  detach: "5m",
  /** Kubernetes retries an expansion as rarely as every five minutes. */
  expand: "15m",
  /** Postgres starting. */
  start: "10m",
  /** Postgres stopping, which waits three minutes for open connections. */
  stop: "10m",
} as const;

/** Whether the cluster runs, and is well: CloudNativePG hibernates no other. */
export const clusterSchema = z.object({
  metadata: z.object({
    annotations: z
      .record(z.string(), z.string())
      .default({})
      .refine((annotations) => annotations["cnpg.io/hibernation"] !== "on", {
        error: `Postgres is stopped. ${START_HINT}`,
      }),
  }),
  status: z.object({
    phase: z.literal("Cluster in healthy state", {
      error:
        "Postgres is not healthy, and CloudNativePG stops only a healthy cluster: see `kubectl describe cluster postgres -n organizzolini`",
    }),
  }),
});

/** The one claim that holds Postgres data. */
export const claimSchema = z
  .object({
    items: z.tuple(
      [
        z.object({
          metadata: z.object({ name: z.string().min(1) }),
          spec: z.object({
            resources: z.object({
              requests: z.object({ storage: sizeSchema }),
            }),
            volumeName: z.string().min(1),
          }),
          status: z.object({
            capacity: z.object({ storage: sizeSchema }),
          }),
        }),
      ],
      { error: "expected one Postgres volume" },
    ),
  })
  .transform(({ items: [{ metadata, spec, status }] }) => ({
    capacity: status.capacity.storage,
    name: metadata.name,
    persistentVolume: spec.volumeName,
    requested: spec.resources.requests.storage,
  }));

/** The names of the backups still running. */
export const runningBackupsSchema = z
  .object({
    items: z.array(
      z.object({
        metadata: z.object({ name: z.string() }),
        status: z.object({ phase: z.string().optional() }).optional(),
      }),
    ),
  })
  .transform(({ items }) =>
    items
      .filter(
        ({ status }) => !FINISHED_BACKUP_PHASES.has(status?.phase ?? "pending"),
      )
      .map(({ metadata }) => metadata.name),
  );

/** Which volume each node holds. */
export const attachmentsSchema = z.object({
  items: z.array(
    z.object({
      metadata: z.object({ name: z.string().min(1) }),
      spec: z.object({
        source: z.object({ persistentVolumeName: z.string().optional() }),
      }),
    }),
  ),
});

/** Whether the filesystem has the size the claim asks for. */
export const isGrown = ({
  capacity,
  filesystem,
  requested,
}: PostgresVolume): boolean =>
  capacity >= requested && filesystem >= requested * FILESYSTEM_SHARE;

/** Message: nothing to do. */
export const grownMessage = ({
  filesystem,
  requested,
}: PostgresVolume): string =>
  `✅ The Postgres volume already has the ${String(requested)} GiB Argo CD applied: df shows ${filesystem.toFixed(1)} GiB. If the chart asks for more, Argo CD has not applied it yet.`;

/** Message: what a run would do. */
export const readyMessage = ({
  filesystem,
  requested,
}: PostgresVolume): string =>
  `🔎 The Postgres volume can grow to ${String(requested)} GiB: df shows ${filesystem.toFixed(1)} GiB, and no Job, backup or long transaction is running. This is a dry run, so nothing changed. Growing it stops every project's database for some minutes.`;

/** Message: the volume grew. */
export const grewMessage = (before: number, after: number): string =>
  `✅ The Postgres volume grew: df shows ${after.toFixed(1)} GiB, up from ${before.toFixed(1)} GiB, and Postgres is running.`;

/** Message: the expansion ended, but the filesystem is still too small. */
export const notGrownMessage = ({
  filesystem,
  requested,
}: PostgresVolume): string =>
  `❌ Postgres is running, but df shows ${filesystem.toFixed(1)} GiB of the ${String(requested)} GiB asked for: see \`kubectl describe pvc -n ${NAMESPACE}\``;

/** Message: what a restart would break. */
export const busyMessage = (work: readonly string[]): string =>
  `❌ Growing the volume restarts Postgres, which would break what is running: ${work.join("; ")}. Wait for it to end.`;

/** Message: the expansion failed, and Postgres is up again. */
export const failedMessage = (reasons: readonly string[]): string =>
  `❌ The volume did not grow. Postgres is running again, with its data intact.\n${reasons.join("\n")}`;

/** Message: Postgres did not come back. */
export const stoppedMessage = (reasons: readonly string[]): string =>
  `❌ Postgres may still be stopped. ${START_HINT}\n${reasons.join("\n")}`;
