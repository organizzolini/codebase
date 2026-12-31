// 🔐 Private Constants

// 🔑 Public Constants

/** Header declaring the mermaid diagram type and its default layout direction. */
export const FILE_IMPORTS_WORKSPACE_GRAPH_MERMAID_HEADER = "graph LR";

/** Diagram stand-in for a workspace with no internal imports. */
export const FILE_IMPORTS_WORKSPACE_GRAPH_UNCONNECTED =
  "_This workspace has no internal file imports, in any project._";

/** Legend explaining the rounded-node convention for an ambient module. */
export const MODULE_GRAPH_AMBIENT_LEGEND =
  "_Rounded modules are global: every module can inject them, so their edges are left out._";

/** Mermaid diagram type and direction the graph is rendered as. */
export const MODULE_GRAPH_MERMAID_HEADER = "flowchart LR";

/** Placeholder diagram for a project with no modules. */
export const MODULE_GRAPH_UNCONNECTED =
  "_This project defines no NestJS modules to graph._";

/** Legend explaining the dashed-edge convention for an implicit dependency. */
export const NEIGHBORHOOD_IMPLICIT_LEGEND =
  "_Dashed edges are dependencies Nx inferred from configuration rather than from code._";

/** Header declaring the mermaid diagram type and its default layout direction. */
export const NEIGHBORHOOD_MERMAID_HEADER = "graph LR";

/** Class definition that highlights the project a diagram is centered on. */
export const NEIGHBORHOOD_SUBJECT_STYLE =
  "  classDef subject fill:#7c3aed,color:#fff,stroke:#4c1d95,stroke-width:2px";

/** Replaces the diagram of a project with no neighbors. */
export const NEIGHBORHOOD_UNCONNECTED =
  "_This project has no immediate Nx dependencies or dependents._";

/** Header declaring the mermaid diagram type and its default layout direction. */
export const NESTJS_MODULES_WORKSPACE_GRAPH_MERMAID_HEADER = "graph LR";

/** Placeholder diagram for a workspace with no NestJS modules. */
export const NESTJS_MODULES_WORKSPACE_GRAPH_UNCONNECTED =
  "_This workspace has no NestJS modules, in any project._";

/** What names the Python diagram of a project that has two. */
export const PYTHON_DIAGRAM_LABEL = "**Python**";

/** Header declaring the mermaid diagram type and its default layout direction. */
export const PYTHON_IMPORT_GRAPH_MERMAID_HEADER = "graph LR";

/** Diagram stand-in for a project with no internal file imports. */
export const PYTHON_IMPORT_GRAPH_UNCONNECTED =
  "_This project has no internal file imports._";

/** What names the TypeScript diagram of a project that has two. */
export const TYPESCRIPT_DIAGRAM_LABEL = "**TypeScript**";

/** Header declaring the mermaid diagram type and its default layout direction. */
export const TYPESCRIPT_IMPORT_GRAPH_MERMAID_HEADER = "graph LR";

/** Diagram stand-in for a project with no internal file imports. */
export const TYPESCRIPT_IMPORT_GRAPH_UNCONNECTED =
  "_This project has no internal file imports._";

/** Header declaring the mermaid diagram type and its default layout direction. */
export const WORKSPACE_GRAPH_MERMAID_HEADER = "graph LR";

/** Replaces the diagram of a workspace with no Nx edges. */
export const WORKSPACE_GRAPH_UNCONNECTED =
  "_This workspace has no Nx dependency edges between its projects._";
