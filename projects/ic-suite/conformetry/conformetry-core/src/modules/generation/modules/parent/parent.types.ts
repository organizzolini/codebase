// 🏷️ Types

/** Lists folders for parent resolution, so Nx passes its `Tree` and the CLI the filesystem. */
export interface FolderReader {
  children(directory: string): string[];
  isFile(path: string): boolean;
}
