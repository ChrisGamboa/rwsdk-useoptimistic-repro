# `useOptimistic` + `navigate()` in rwsdk

Demonstrates how to correctly use React 19's `useOptimistic` with rwsdk's `navigate()`.

## The key: `async` / `await`

`startTransition` must be `async` and `await` the `navigate()` call so React tracks the transition as pending:

```tsx
// Broken — transition completes synchronously, useOptimistic reverts (flash)
startTransition(() => {
  setOptimisticIds(nextIds)
  navigate(...)
})

// Works — React tracks the async transition, optimistic state holds
startTransition(async () => {
  setOptimisticIds(nextIds)
  await navigate(...)
})
```

## Run

```bash
pnpm install
pnpm dev
```

Throttle to Slow 3G in DevTools to observe the optimistic state holding until the server responds.
