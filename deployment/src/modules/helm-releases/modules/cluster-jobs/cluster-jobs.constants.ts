import { z } from "zod";

// 🔐 Private Constants

/** The conditions that end a Job. */
const FINISHED_CONDITIONS = new Set(["Complete", "Failed"]);

// 🔑 Public Constants

/** The databases a Job can write. */
export const CLUSTER_JOB_TARGETS = ["production", "staging"] as const;

/** The chart every Job renders from, whose name ends every Job's. */
export const JOB_CHART = "kubernetes-job";

/** The entry file every command-line image runs. */
export const ENTRY_FILE = "main.js";

/** A project's name, as its namespace and databases carry it. */
export const projectOptionSchema = z
  .string({ error: "--project is required, such as --project lexico" })
  .regex(/^[a-z][a-z0-9_]*$/u, "--project must be a project's name");

/** The label every Job carries, whichever project it belongs to. */
export const JOB_SELECTOR = `app.kubernetes.io/name=${JOB_CHART}`;

/** The cluster's Jobs: which each is, and whether it ended. */
export const jobListSchema = z
  .object({
    items: z.array(
      z
        .object({
          metadata: z.object({
            name: z.string().min(1),
            namespace: z.string().min(1),
            uid: z.string().min(1),
          }),
          status: z
            .object({
              conditions: z
                .array(z.object({ status: z.string(), type: z.string() }))
                .optional(),
            })
            .optional(),
        })
        .transform(({ metadata, status }) => ({
          ...metadata,
          finished: (status?.conditions ?? []).some(
            ({ status: state, type }) =>
              state === "True" && FINISHED_CONDITIONS.has(type),
          ),
        })),
    ),
  })
  .transform(({ items }) => items);

/** Message: a project none of whose command lines runs as a Job. */
export const unknownProjectMessage = (
  project: string,
  known: readonly string[],
): string =>
  `❌ ${project} has no command line that runs in the cluster: choose ${known.join(", ")}`;

/** Message: the cluster's one Job slot is taken. */
export const runningJobMessage = (job: string, namespace: string): string =>
  `❌ ${job} is still running, and the cluster runs one Job at a time. Follow it with \`kubectl logs -f job/${job} -n ${namespace}\`, or stop it with \`kubectl delete job ${job} -n ${namespace}\``;

/** Message: how to follow the Job just created. */
export const startedJobMessage = (
  job: string,
  namespace: string,
  database: string,
): string =>
  `### 🚀 Started \`${job}\`, which writes \`${database}\`

It runs on in the cluster. Follow it, wait for it, or stop it with:

\`\`\`bash
kubectl logs -f job/${job} -n ${namespace}
kubectl wait job/${job} -n ${namespace} --for=condition=complete --timeout=1h
kubectl delete job ${job} -n ${namespace}
\`\`\`

The next Job of ${namespace} removes this one, with its logs, once it has finished. So does the cluster, after a day.`;
