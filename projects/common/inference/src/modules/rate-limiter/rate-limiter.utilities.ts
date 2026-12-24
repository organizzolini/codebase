// 🌎 Public Functions

/** Waits out a delay, ending early when the caller's signal aborts. */
export async function pause(
  delay: number,
  signal: AbortSignal | undefined,
): Promise<void> {
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, delay);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

// 🔏 Private Functions
