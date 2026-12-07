<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/observability`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 28 |
| Files | 13 |
| Calls traced | 5 |
| Call stacks | 1 |
| Deepest stack | 4 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 4 |
| `maximumCallableBreadth` | 2 |

### Call stacks (depth)

**1. `CallExpression`** — depth 4 · orphan-root

```text
🚀 CallExpression(node: SimpleCallExpression & Rule.NodeParentExtension): void [projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:146]
  └─> checkMessageArgumentConvention(argument: MessageArgumentShape): ConventionalLogMessageViolation | undefined [projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:75]
     ↳ Extracts an argument's static text and checks it.
    └─> checkConventionalMessage(text: string): ConventionalLogMessageViolation | undefined [projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:50]
       ↳ Checks a static message's text against the logging convention.
      └─> parseLogMessage(message: string): ParsedLogMessage [projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:108]
         ↳ Splits a leading emoji off a message, leaving prose behind.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `checkConventionalMessage` | 2 | `parseLogMessage`, `isConventionalVerb` | `projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:50` |
| `CallExpression` | 2 | `isLoggerObjectText`, `checkMessageArgumentConvention` | `projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:146` |
| `checkMessageArgumentConvention` | 1 | `checkConventionalMessage` | `projects/common/observability/src/lib/conventional-log-message.eslint-rule.ts:75` |
<!-- callidescope:end -->
