import { readFileSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'

const source = readFileSync('edge/index.js', 'utf8')
const origin = 'https://example.org/api/'
const ids = ['website', 'health', 'releases', 'android', 'windows', 'macos']

function monitor(read) {
  let recovery
  const put = vi.fn((key, value) => {
    if (key === 'status_v1_recovered') recovery = value
  })
  const edge = new Function('EdgeKV', source.replace('export default', 'return'))(
    class {
      get(key, options) {
        if (key === 'config') return JSON.stringify({ CPE_STATUS_TOKEN: 'test-only' })
        if (key === 'status_v1_recovered') return recovery
        if (key === 'status_v1_store') return read(options.type)
      }
      put = put
    }
  )
  const get = () => edge.fetch(new Request(origin + 'status/summary?days=90&verify=1'))
  const ingest = (reports) =>
    edge.fetch(
      new Request(origin + 'status/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-only' },
        body: JSON.stringify({ reports }),
      })
    )
  return { put, get, ingest }
}

function sample(offset) {
  return {
    at: new Date(Date.now() - offset * 300_000).toISOString(),
    services: ids.map((id) => ({ id, state: 'operational', httpStatus: 200, version: '3.7.1' })),
  }
}

afterEach(() => {
  delete globalThis.__CPE_PLUS_PLUS_EDGE_RUNTIME__
  vi.useRealTimers()
})

it('recovers a full day through a stream, including duplicate detection on the next write', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-15T19:12:00Z'))
  const first = monitor(() => undefined)
  expect((await first.ingest(Array.from({ length: 288 }, (_, i) => sample(i + 1)))).status).toBe(
    200
  )
  const saved = first.put.mock.calls[0][1]
  const recovered = monitor((type) => {
    if (type === 'text') throw new Error('Text read failed')
    return new Response(saved).body
  })
  const summary = await (await recovered.get()).json()
  expect(summary.totals.samples).toBe(288)
  expect(summary.history).toHaveLength(288)
  expect(await (await recovered.ingest([sample(1), sample(0)])).json()).toMatchObject({
    stored: 1,
    duplicates: 1,
  })
  const state = JSON.parse(recovered.put.mock.calls[0][1])
  expect(Object.values(state.days).reduce((n, day) => n + day.samples, 0)).toBe(289)
})

it.each([undefined, '', '{', '{}'])(
  'never overwrites history on an unreadable retry (%s)',
  async (retry) => {
    const broken = monitor((type) => {
      if (type === 'text') throw new Error('private provider error')
      return retry
    })
    const summary = await broken.get()
    expect(summary.status).toBe(503)
    expect(await summary.text()).not.toContain('private provider error')
    expect((await broken.ingest([sample(0)])).status).toBe(503)
    expect(broken.put).not.toHaveBeenCalled()
  }
)

it('recovers intact days and fills a gap without recounting an earlier check or replacing the original', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-15T19:12:00Z'))
  const seed = monitor(() => undefined)
  const failure = sample(3)
  failure.services[0].state = 'unavailable'
  failure.services[0].httpStatus = 503
  await seed.ingest([failure, sample(1)])
  const saved = seed.put.mock.calls[0][1]
  const damaged = monitor(() => saved.slice(0, saved.indexOf('"recentSlots"')))
  expect((await (await damaged.get()).json()).totals.samples).toBe(2)
  expect(damaged.put).not.toHaveBeenCalled()
  const batch = [sample(3), sample(2), sample(0)]
  expect(await (await damaged.ingest(batch)).json()).toMatchObject({stored: 2, duplicates: 1})
  expect(await (await damaged.ingest(batch)).json()).toMatchObject({stored: 0, duplicates: 3})
  expect(damaged.put.mock.calls.map(([key]) => key)).toEqual(['status_v1_recovered'])
  const data = await (await damaged.get()).json()
  expect(data.totals).toMatchObject({samples: 4, coverage: 100, availability: 75})
  expect(data.services.website.failed).toBe(1)
})

it('rejects a truncated snapshot with inconsistent service counts', async () => {
  const seed = monitor(() => undefined)
  await seed.ingest([sample(1)])
  const state = JSON.parse(seed.put.mock.calls[0][1])
  Object.values(state.days)[0].services.website.checks = 42
  const text = JSON.stringify(state)
  const broken = monitor(() => text.slice(0, text.indexOf('"history"') + 18))
  expect((await broken.get()).status).toBe(503)
  expect((await broken.ingest([sample(0)])).status).toBe(503)
  expect(broken.put).not.toHaveBeenCalled()
})
