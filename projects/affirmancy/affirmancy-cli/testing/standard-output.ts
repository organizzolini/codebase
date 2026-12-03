import { vi } from "vitest";

/** Runs the action and returns everything it wrote to standard output. */
export async function captureStandardOutput(
  action: () => Promise<unknown>,
): Promise<string> {
  const chunks: string[] = [];
  const write = vi
    .spyOn(process.stdout, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      chunks.push(String(chunk));

      return true;
    });

  try {
    await action();
  } finally {
    write.mockRestore();
  }

  return chunks.join("");
}
