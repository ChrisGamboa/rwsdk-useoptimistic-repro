'use client'

import { startTransition, useOptimistic } from 'react'
import { navigate } from 'rwsdk/client'

interface Option {
  id: string
  label: string
}

/**
 * useOptimistic + navigate() works when startTransition is async and awaits navigate().
 *
 * Key: React 19's startTransition tracks async callbacks — the transition stays
 * "pending" until the promise resolves, so useOptimistic holds its value.
 *
 * Without async/await, the transition completes synchronously and the
 * optimistic state reverts immediately (visible as a flash).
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

    startTransition(async () => {
      setOptimisticIds(nextIds)
      await navigate(qs ? `/?${qs}` : '/')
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
