# `useOptimistic` + `navigate()` repro

Minimal reproduction showing that React's `useOptimistic` doesn't work with rwsdk's `navigate()`.

## The issue

When using `useOptimistic` inside a `startTransition` that wraps `navigate()`, the optimistic state **flashes and reverts** instead of persisting until the server re-renders.

```tsx
startTransition(() => {
  setOptimisticIds(nextIds)   // optimistic update
  navigate(`/?ids=${nextIds}`) // trigger RSC re-render
})
```

**Expected:** Checkbox toggles instantly and stays toggled until the server response arrives with matching props.

**Actual:** Checkbox flashes (reverts to server state immediately), then updates only when the server response completes.

## Root cause

In `rwsdk/dist/runtime/client/client.js`, the `Content` component applies the RSC payload inside its **own** `startTransition`:

```js
// client.js line ~214
const [_isPending, startTransition] = React.useTransition();
transportContext.setRscPayload = (v) => startTransition(() => {
    setStreamData(v);
});
```

So there are **two separate transitions**:

1. **Ours** — contains `setOptimisticIds()` + `navigate()`. Completes synchronously because `navigate()` is fire-and-forget (it `await`s `__rsc_callServer` but our `startTransition` callback doesn't await it).
2. **rwsdk's** — contains the actual `setStreamData()` that triggers the re-render with new server props.

Since `useOptimistic` only holds its optimistic value while a transition is **pending**, and our transition completes immediately, the optimistic state reverts before rwsdk's transition even starts.

## Reproduce

```bash
pnpm install
pnpm dev
```

1. Open http://localhost:5173
2. Open DevTools → Network → Throttle to "Slow 3G"
3. Click a checkbox
4. Observe the flash / delay

## Workaround

Use `useState` + `useEffect` for manual optimistic state:

```tsx
const [localIds, setLocalIds] = useState(selectedIds)
useEffect(() => { setLocalIds(selectedIds) }, [selectedIds])

function handleToggle(id: string) {
  const nextIds = /* toggle logic */
  setLocalIds(nextIds)  // instant update
  navigate(...)         // server re-render eventually syncs via useEffect
}
```
