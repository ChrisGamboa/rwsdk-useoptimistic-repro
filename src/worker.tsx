import { defineApp } from 'rwsdk/worker'
import { render, route } from 'rwsdk/router'
import { Document } from './Document'
import { App } from './App'

export type AppContext = {}

const app = defineApp([
  render(Document, [
    route('/', ({ request }) => {
      const url = new URL(request.url)
      const selectedIds =
        url.searchParams.get('ids')?.split(',').filter(Boolean) ?? []
      return <App selectedIds={selectedIds} />
    }),
  ]),
])

export default app
