# inference

The shared OpenRouter chat model for any NestJS project here, built on
`@langchain/openrouter`. It is a library: no command, no server. A consumer
imports `InferenceModule` and validates its environment with
`inferenceEnvironmentSchema` (`OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, the
model id) in its root `ConfigModule`.

## Modules

- `inference`: `InferenceService` calls one configured model at four
  temperature tiers (validator 0.06, analytical 0.12, generative 0.24,
  creative 0.48). `generate` returns text and `generateStructured` returns
  output parsed against a Zod schema, each with the call's token usage so the
  caller can persist it, totalled across every attempt because a retried
  attempt is still billed. Both retry up to six attempts with exponential
  backoff of one to ten seconds, as the Python `tenacity` loop did, but only
  transient failures: HTTP 429 and 5xx, network and timeout errors, an
  unparsable structured response, and blank generated text. Any other failure
  (a rejected key, exhausted credit, a bad request) is thrown at once.

Tests mock `ChatOpenRouter`; nothing touches the network.
