import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What is read of the installed Nx's `package.json`: the file to run. */
export const nxManifestSchema = z.object({
  bin: z.object({ nx: z.string() }),
});

/** What is read of the task graph file `nx affected --graph` writes. */
export const affectedGraphSchema = z.object({
  tasks: z.object({
    tasks: z.record(
      z.string(),
      z.object({
        projectRoot: z.string(),
        target: z.object({ project: z.string(), target: z.string() }),
      }),
    ),
  }),
});
