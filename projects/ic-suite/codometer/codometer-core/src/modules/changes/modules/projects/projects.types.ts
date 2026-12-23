// 🏷️ Types

/** A folder of the tree that holds a project. */
export interface Project {
  name: string;
  /** Relative to the tree; `.` for the tree itself. */
  root: string;
}
