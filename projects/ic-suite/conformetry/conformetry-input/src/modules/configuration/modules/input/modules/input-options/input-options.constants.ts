// 🔐 Private Constants

// 🔑 Public Constants

/** Options that configure the generator, not its inputs. */
export const RESERVED_GENERATOR_OPTION_NAMES = new Set([
  "config",
  "help",
  "instancePath",
  "template",
]);

/** Subcommand token stripped from raw arguments before option scanning. */
export const GENERATE_COMMAND_TOKEN = "generate";
