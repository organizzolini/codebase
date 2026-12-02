## Retries and timeout

The service is the only retry loop: the model is built with `maxRetries: 0`.
Each attempt is aborted after `INFERENCE_TIMEOUT_MILLISECONDS` (two minutes),
and the resulting `TimeoutError` is retried like any other transient failure.

## Test

```bash
nx run inference:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
