import type {
  ApiReadAnswer,
  ApiReadFailure,
  UseApiReadResult,
} from "./use-api-read.types";

// 🌎 Public Functions

/** What a hook holds now: a cached answer first, else the last. */
export function toReadResult<TResult>(
  answer: ApiReadAnswer<TResult> | undefined,
  failure: ApiReadFailure | undefined,
  asked: Readonly<{
    key: string;
    scope: string;
    settled: TResult | undefined;
  }>,
): Omit<UseApiReadResult<TResult>, "retry"> {
  const { key, scope, settled } = asked;
  const error = failure?.key === key ? failure.error : undefined;

  return {
    data: settled ?? toKept(answer, scope),
    error,
    isLoading: settled === undefined && answer?.key !== key && !error,
  };
}

// 🔏 Private Functions

/** The last answer's data, when it was of the same query. */
function toKept<TResult>(
  answer: ApiReadAnswer<TResult> | undefined,
  scope: string,
): TResult | undefined {
  return answer?.scope === scope ? answer.data : undefined;
}
