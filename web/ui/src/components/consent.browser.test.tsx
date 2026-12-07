import { useConsent } from '@c15t/react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import initResponse from './__fixtures__/consent-init.json'
import { WebConsent } from './consent'

function Probe() {
  return <output data-testid="measurement">{String(useConsent('measurement'))}</output>
}

const mount = () =>
  render(
    <WebConsent locale="en-US" backendURL="/test-consent">
      <Probe />
    </WebConsent>,
  )

beforeEach(async () => {
  localStorage.clear()
  for (const cookie of await cookieStore.getAll()) {
    if (cookie.name?.startsWith('c15t')) await cookieStore.delete(cookie.name)
  }
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function mockBackend() {
  const fetch = vi.fn(async (input: RequestInfo | URL) => {
    if (String(input).includes('/init')) return Response.json(initResponse)
    return Response.json({ subjectId: crypto.randomUUID(), consentId: crypto.randomUUID() })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

test('rejects measurement and preserves the choice when the other app mounts', async () => {
  const fetch = mockBackend()
  const firstApp = mount()
  expect(screen.getByTestId('measurement').textContent).toBe('false')
  fireEvent.click(await screen.findByRole('button', { name: /reject all/i }))
  await expect
    .poll(() => fetch.mock.calls.some(([url]) => String(url).includes('/subjects')))
    .toBe(true)
  await expect.poll(() => localStorage.getItem('c15t')).not.toBeNull()

  firstApp.unmount()
  mount()
  await expect
    .poll(() => fetch.mock.calls.filter(([url]) => String(url).includes('/init')).length)
    .toBeGreaterThanOrEqual(2)
  expect(screen.getByTestId('measurement').textContent).toBe('false')
  expect(screen.queryByRole('button', { name: /reject all/i })).toBeNull()
  fireEvent.click(await screen.findByRole('button', { name: 'Privacy settings' }))
  expect(await screen.findByRole('dialog')).toBeTruthy()
})

test('only permits measurement after an explicit acceptance', async () => {
  mockBackend()
  mount()
  expect(screen.getByTestId('measurement').textContent).toBe('false')
  fireEvent.click(await screen.findByRole('button', { name: /accept all/i }))
  await expect.poll(() => screen.getByTestId('measurement').textContent).toBe('true')
})

test('keeps the app usable and measurement denied when the backend fails', async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 503 }))
  vi.stubGlobal('fetch', fetch)
  mount()
  await expect.poll(() => fetch.mock.calls.length).toBeGreaterThan(0)
  expect(screen.getByTestId('measurement').textContent).toBe('false')
  expect(screen.queryByRole('button', { name: /accept all/i })).toBeNull()
})
