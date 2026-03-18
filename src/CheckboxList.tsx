'use client'

import { startTransition, useOptimistic } from 'react'
import { navigate } from 'rwsdk/client'

interface Option {
  id: string
  label: string
}

/**
 * Demonstrates the issue: useOptimistic + navigate() doesn't work as expected.
 *
 * Expected: checkbox toggles instantly, stays toggled until server re-renders.
 * Actual: checkbox flashes (reverts immediately), then updates when server responds.
 *
 * Root cause: navigate() calls __rsc_callServer which eventually calls
 * setRscPayload inside rwsdk's OWN startTransition (in the Content component
 * at client.js:214). Our startTransition completes synchronously, so
 * useOptimistic reverts. The actual re-render happens in a different transition.
 */
export function CheckboxList({
  options,
  selectedIds,
}: {
  options: Option[]
  selectedIds: string[]
}) {
  const [optimisticIds, setOptimisticIds] = useOptimistic(selectedIds)

  function handleToggle(id: string) {
    const next = new Set(optimisticIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    const nextIds = Array.from(next)

    const params = new URLSearchParams()
    if (nextIds.length > 0) {
      params.set('ids', nextIds.join(','))
    }
    const qs = params.toString()

    startTransition(() => {
      setOptimisticIds(nextIds)
      navigate(qs ? `/?${qs}` : '/')
    })
  }

  return (
    <div>
      {options.map((opt) => {
        const checked = optimisticIds.includes(opt.id)
        return (
          <label
            key={opt.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 0',
              cursor: 'pointer',
            }}
          >
            <input
              type='checkbox'
              checked={checked}
              onChange={() => handleToggle(opt.id)}
            />
            <span style={{ fontWeight: checked ? 600 : 400 }}>{opt.label}</span>
          </label>
        )
      })}
      <p style={{ marginTop: 16, fontSize: 12, color: '#999' }}>
        Optimistic: [{optimisticIds.join(', ')}]
      </p>
    </div>
  )
}
