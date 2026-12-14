// 🔐 Private Constants

// 🔑 Public Constants

// 🚨 Errors

/**
 * Raised when a supplied project graph file is not a project graph. It is the only check
 * a supplied graph gets; without it, the failure is a crash naming no file.
 */
export class InvalidProjectGraphError extends Error {
  constructor(filePath: string) {
    super(
      `Supplied project graph has no nodes or dependencies: ${filePath}. Expected the JSON that \`nx graph --file=graph.json\` emits.`,
    );
    this.name = "InvalidProjectGraphError";
  }
}
