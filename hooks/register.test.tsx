import { expect, mock, test } from 'claude-code/testing'

test('session start sets the whole look', async ($, on) => {
  const sets: any[] = []
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true as const, requestId: 'test' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(sets.length).toBe(1)
  expect(sets[0].backdrop.scene).toBe('paper-sunset')
  expect(sets[0].colors.label).toBe('Paper Sunset')
  expect(sets[0].style.UserMessage.length).toBe(4)
})

test('the backdrop draws the sea on desktop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'paper-sunset',
    component: 'Backdrop',
    props: { scene: 'paper-sunset' },
    surface: 'desktop',
  } as any)

  const svg = await ui.find({ type: 'Svg' })
  expect(String(svg?.props.source)).toContain('id="sky"')
  await ui.unmount()
})

test('a set no window drew is tried again on the next prompt, then not again', async ($, on) => {
  const sets: any[] = []
  on('theme.set', (_, e) => {
    sets.push(e)
    return sets.length === 1
      ? { value: { isDrawn: false as const, reason: 'no window yet', requestId: 'test' } }
      : { value: { isDrawn: true as const, requestId: 'test' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => e)

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'hi' } as any)
  await $.prompt.submit({ text: 'again' } as any)

  expect(sets.length).toBe(2)
})

test('an undrawn first set is retried on a timer until drawn', async ($, on) => {
  const clock = mock.clock(on)
  const sets: any[] = []
  on('theme.set', (_, e) => {
    sets.push(e)
    return sets.length < 3
      ? { value: { isDrawn: false as const, reason: 'no window yet', requestId: 'test' } }
      : { value: { isDrawn: true as const, requestId: 'test' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(10000)

  expect(sets.length).toBe(3)
})
