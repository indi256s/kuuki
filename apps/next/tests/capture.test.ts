import { test, expect, type Page } from '@playwright/test'
import { claimUsername, fixtureHeaders, fillManualFlight } from './helpers'

async function freshAccount(page: Page, origin: string) {
  const email = `capture-${crypto.randomUUID()}@example.test`
  const response = await page.request.post('/api/auth/sign-up/email', {
    headers: fixtureHeaders(origin),
    data: { email, password: 'capture-password-2026' },
  })
  expect(response.status()).toBe(201)
  await claimUsername(page, origin)
}

test('Overview counts a new flight beyond a previously saved date range', async ({
  page,
  baseURL,
}) => {
  await freshAccount(page, baseURL!)
  const csrf = (await page.context().cookies()).find((cookie) => cookie.name === 'kuuki_csrf')!
  const headers = { Origin: baseURL!, 'X-CSRF-Token': decodeURIComponent(csrf.value) }
  const previousFlight = await page.request.post('/api/flights', {
    headers: { ...headers, 'Idempotency-Key': crypto.randomUUID() },
    data: { date: '2025-05-10', origin: 'BOS', destination: 'JFK' },
  })
  expect(previousFlight.status()).toBe(201)
  const prefs = await (await page.request.get('/api/me/overview/prefs')).json()
  const saved = await page.request.put('/api/me/overview/prefs', {
    headers,
    data: { ...prefs, filter: { period: { from: '2025-05-01', to: '2025-05-31' } } },
  })
  expect(saved.status()).toBe(200)

  await page.goto('/overview')
  const flights = page.getByLabel('Flights', { exact: true })
  await expect(flights).toHaveText('1')
  const tabs = page.getByRole('navigation', { name: 'Tabs' })
  await tabs.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Flight by hand', exact: true }).click()
  await fillManualFlight(page)
  await page.getByRole('button', { name: 'Save flight' }).click()
  await page.waitForURL('**/overview')

  await expect(flights).toHaveText('2')
  await expect(page.getByRole('button', { name: 'Period: All time' })).toBeVisible()
})

test('manual capture retries the original uncertain save, then edits and deletes the flight', async ({
  page,
  baseURL,
}) => {
  await freshAccount(page, baseURL!)
  await page.goto('/add')
  await fillManualFlight(page)
  let firstKey = ''
  let writes = 0
  await page.route('**/api/flights', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    writes++
    const key = route.request().headers()['idempotency-key']
    if (writes === 1) {
      firstKey = key
      const accepted = await route.fetch()
      expect(accepted.status()).toBe(201)
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: '{"error":"Response lost"}',
      })
    } else {
      expect(key).toBe(firstKey)
      await route.continue()
    }
  })
  await page.getByRole('button', { name: 'Save flight' }).click()
  await expect(page.getByRole('button', { name: 'Retry original save' })).toBeVisible()
  await page.getByRole('button', { name: 'Retry original save' }).click()
  await page.waitForURL('**/journal')
  await expect(page.getByText('Flight saved', { exact: true })).toBeVisible()
  expect(writes).toBe(2)

  const listing = await page.request.get('/api/flights/all')
  expect(listing.status()).toBe(200)
  const flights = (await listing.json()) as { id: number }[]
  expect(flights).toHaveLength(1)
  await page.goto(`/journal/${flights[0].id}/edit`)
  await page.getByRole('button', { name: 'Optional details', exact: true }).click()
  await page.getByLabel('Flight number', { exact: true }).fill('AA123')
  await page.getByRole('button', { name: 'Save flight' }).click()
  await expect(page.getByRole('heading', { name: 'Flight saved' })).toBeVisible()
  const edited = await page.request.get(`/api/flights/${flights[0].id}`)
  expect(((await edited.json()) as { flight_number: string }).flight_number).toBe('AA123')
  await page.goto(`/journal/${flights[0].id}/edit`)
  await page.getByRole('button', { name: 'Delete flight', exact: true }).click()
  await expect(
    page
      .getByRole('dialog', { name: /^Delete .+ → .+\?$/ })
      .getByRole('button', { name: 'Cancel', exact: true }),
  ).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Delete flight', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Delete flight', exact: true }).click()
  await page
    .getByRole('dialog', { name: /^Delete .+ → .+\?$/ })
    .getByRole('button', { name: 'Delete flight', exact: true })
    .click()
  await page.waitForURL('**/journal')
  expect((await (await page.request.get('/api/flights/all')).json()) as unknown[]).toHaveLength(0)
})
