## ⚠️ Important Reminders

- **Always use `bun`** as the package manager (NOT npm, yarn, or pnpm)
- Do type checkingin new modifications to prevent type errors during build
- if you get stuck or confussed, ask me to clarify or provide more context. I will add them in this file for future reference. This file is meant to be a living document that evolves with the project, so feel free to update it as needed.

## TypeScript Conventions

Four hard rules applied across all `.ts` files:

- **No `as` type assertions** — Use Zod `safeParse`, type guards, or `satisfies` to narrow `unknown`. Unsafe casts hide runtime shape mismatches.
- **`as const` instead of enums** — TypeScript enums emit runtime JS and have surprising semantics. `as const` objects are plain values with inferred literal types.
- **Type aliases, not interfaces** — Use `type Foo = { ... }`. Interfaces allow declaration merging; aliases don't — prevents accidental augmentation.
- **`unknown` not `any`** — `any` disables the type checker. `unknown` forces a narrowing step before use.
