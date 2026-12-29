import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `gh` binary live reads run, so tests can shadow it. */
export const GITHUB_CLI_BINARY = "gh";

/** A JSON array of anything: all a REST page is read as. */
export const jsonListSchema = z.array(z.unknown());
