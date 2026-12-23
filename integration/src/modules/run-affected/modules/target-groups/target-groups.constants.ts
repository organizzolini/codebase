import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The executor of a target that only runs its dependencies. */
export const GROUP_EXECUTOR = "nx:noop";

/** The target definitions in `nx graph --file` output. */
export const projectGraphSchema = z.object({
  graph: z.object({
    nodes: z.record(
      z.string(),
      z.object({
        data: z.object({
          targets: z.record(
            z.string(),
            z.object({
              dependsOn: z.array(z.unknown()).optional(),
              executor: z.string().optional(),
            }),
          ),
        }),
      }),
    ),
  }),
});
