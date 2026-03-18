import { CheckboxList } from './CheckboxList'

const OPTIONS = [
  { id: 'apple', label: 'Apple' },
  { id: 'banana', label: 'Banana' },
  { id: 'cherry', label: 'Cherry' },
  { id: 'durian', label: 'Durian' },
]

export function App({ selectedIds }: { selectedIds: string[] }) {
  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: 500, margin: '40px auto' }}>
      <h1>useOptimistic + navigate() repro</h1>
      <p style={{ color: '#666', fontSize: 14 }}>
        Checkboxes use <code>useOptimistic</code> inside a{' '}
        <code>startTransition</code> that wraps <code>navigate()</code>.
        The optimistic state flashes because rwsdk's internal{' '}
        <code>Content</code> component applies the RSC payload in a{' '}
        <strong>separate</strong> <code>startTransition</code>, so{' '}
        <code>useOptimistic</code> reverts before the new server props arrive.
      </p>
      <p style={{ color: '#666', fontSize: 14 }}>
        Throttle to Slow 3G in DevTools to see the delay clearly.
      </p>
      <hr />
      <h3>Server props: [{selectedIds.join(', ')}]</h3>
      <CheckboxList options={OPTIONS} selectedIds={selectedIds} />
    </div>
  )
}
