import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatusTimeline from '@/components/StatusTimeline.vue'
import type { StatusDay } from '@/utils/status'

function day(date: string, checks: number, failed = 0): StatusDay {
  return {
    date,
    samples: checks,
    expected: 288,
    coverage: (checks / 288) * 100,
    services: { website: { checks, failed, available: checks - failed, availability: null } },
  }
}

const daily = [day('2026-11-29', 0), day('2026-11-30', 288, 2), day('2026-12-01', 12)]
const props = { daily, service: 'website', name: '官网', availability: '99.33%' }

describe('daily availability', () => {
  it('distinguishes missing checks from outages, including when using the keyboard', async () => {
    const view = mount(StatusTimeline, { props })
    const timeline = view.get('[role=slider]')
    await timeline.trigger('focus')
    expect(timeline.attributes('aria-valuetext')).toContain('12 次检查，全部正常')
    await timeline.trigger('keydown', { key: 'ArrowLeft' })
    expect(timeline.attributes('aria-valuetext')).toContain('288 次检查，2 次异常')
    await timeline.trigger('keydown', { key: 'Home' })
    expect(timeline.attributes('aria-valuetext')).toContain('没有检查记录')
    await timeline.trigger('keydown', { key: 'Escape' })
    expect(view.findAll('time').map((t) => t.attributes('datetime'))).toEqual([
      '2026-11-29',
      '2026-12-01',
    ])
    view.unmount()
  })

  it('tracks the selected calendar day when a refresh rolls the window forward', async () => {
    const view = mount(StatusTimeline, { props })
    await view.findAll('i')[2]!.trigger('click')
    await view.setProps({ daily: [daily[1]!, day('2026-12-01', 288, 1), day('2026-12-02', 1)] })
    expect(view.get('[role=slider]').attributes('aria-valuetext')).toBe(
      '2026-12-01，288 次检查，1 次异常'
    )
    expect(view.get('[role=slider]').attributes('aria-valuenow')).toBe('2')
    view.unmount()
  })
})
