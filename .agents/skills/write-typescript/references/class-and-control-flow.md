# Class and Control Flow Patterns

## Readonly Class Properties

Properties that are never mutated after construction must be `readonly`.

```typescript
// ❌ WRONG
class UserService {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }
}

// ✅ CORRECT
class UserService {
  constructor(private readonly logger: Logger) {}
}
```

## Always Use Curly Braces

All control-flow statements (`if`, `else`, `for`, `while`) must use braces.

```typescript
// ❌ WRONG
if (condition) doSomething();

// ✅ CORRECT
if (condition) {
  doSomething();
}
```

## No Else After Return

Use early returns instead of `else` after a `return`.

```typescript
// ❌ WRONG
function getStatus(isActive: boolean): string {
  if (isActive) {
    return "active";
  } else {
    return "inactive";
  }
}

// ✅ CORRECT
function getStatus(isActive: boolean): string {
  if (isActive) {
    return "active";
  }

  return "inactive";
}
```

## Object Shorthand

Use property shorthand when names match.

```typescript
// ❌ WRONG
const user = { age: age, name: name };

// ✅ CORRECT
const user = { age, name };
```

## Compare Strings with localeCompare

Pick the earlier or later of two date strings with `localeCompare`, not `<` or `>` in a ternary: the `lint-code` write pass rewrites that ternary to `Math.min` or `Math.max`, which gives `NaN` for strings.

```typescript
// ✅ Good
const later = first.localeCompare(second) > 0 ? first : second;

// ❌ Bad: the autofix turns this into Math.max(first, second)
const later = first > second ? first : second;
```

## Template Literals Over Concatenation

Use template literals rather than string concatenation.

```typescript
// ❌ WRONG
const message = "Hello, " + name + "!";

// ✅ CORRECT
const message = `Hello, ${name}!`;
```
