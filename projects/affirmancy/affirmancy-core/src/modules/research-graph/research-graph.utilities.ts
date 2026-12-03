import { ThreadFailedError } from "./research-graph.constants";

/** Runs the graph invocation; a failure leaves as a `ThreadFailedError` naming the thread, with the original as its cause. */
export async function invokeThread<Result>(
  threadId: string,
  invocation: () => Promise<Result>,
): Promise<Result> {
  try {
    return await invocation();
  } catch (error) {
    throw new ThreadFailedError(threadId, error);
  }
}
