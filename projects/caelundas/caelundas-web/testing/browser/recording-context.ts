import { vi } from "vitest";

// jsdom draws nothing: a canvas's `getContext` is answered with a context
// that keeps each call beside the drawing state it was made under.

/** One call made on the context. */
export interface RecordedCall {
  args: unknown[];
  name: string;
  state: Readonly<Record<string, unknown>>;
}

/** A 2D context that remembers what was drawn. */
export interface RecordingContext {
  calls: RecordedCall[];
  context: CanvasRenderingContext2D;
  /** The calls of one method, in order. */
  named: (name: string) => RecordedCall[];
}

/** A context whose text is 6 pixels a character and whose scale is 1. */
export function createRecordingContext(): RecordingContext {
  const calls: RecordedCall[] = [];
  const stack: Record<string, unknown>[] = [];
  let state: Record<string, unknown> = { lineDash: [] };
  const answers: Record<string, (args: unknown[]) => unknown> = {
    createRadialGradient: () => ({ addColorStop: () => {} }),
    getTransform: () => ({ a: 1, b: 0 }),
    measureText: ([text]) => ({ width: String(text).length * 6 }),
    restore: () => {
      state = stack.pop() ?? state;
    },
    save: () => {
      stack.push({ ...state });
    },
    setLineDash: ([dash]) => {
      state["lineDash"] = dash;
    },
  };
  const proxy: object = new Proxy(
    {},
    {
      get: (_target, name: string) =>
        name in state
          ? state[name]
          : (...args: unknown[]): unknown => {
              const answer = answers[name]?.(args);

              calls.push({ args, name, state: { ...state } });

              return answer;
            },
      // It answers to every member of a context, which the guard asks after.
      has: () => true,
      set: (_target, name: string, value: unknown) => {
        state[name] = value;

        return true;
      },
    },
  );

  if (!isContext(proxy)) {
    throw new Error("The recording context answers to no method");
  }

  const context = proxy;

  return {
    calls,
    context,
    named: (name) => calls.filter((call) => call.name === name),
  };
}

/** Makes every canvas in the test hand out one recording context. */
export function installRecordingContext(): RecordingContext {
  const recording = createRecordingContext();

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    recording.context,
  );

  return recording;
}

/** Whether something draws as a 2D context does. */
function isContext(value: object): value is CanvasRenderingContext2D {
  return "fillRect" in value;
}
