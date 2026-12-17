import { test, expect } from '@playwright/test'

test('authenticated event lifecycle and replay', async ({ page }) => {
  test.setTimeout(120000)
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    if (path.startsWith('/api/')) console.log(response.status(), path)
  })
  page.on('pageerror', (error) => console.log('Browser error', error.name))
  const heading = async (name: string) =>
    expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  const email = 'demo-' + crypto.randomUUID() + '@example.org'
  const password = crypto.randomUUID()
  const capture = async (name: string) => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: 'screenshots/' + name + '.png',
      fullPage: true,
      animations: 'disabled',
    })
  }
  expect((await page.request.get('/actuator/prometheus')).status()).toBe(404)
  await page.goto('/')
  await capture('overview')
  await page.goto('/events')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('link', { name: 'Create an account' }).click()
  await heading('Create account')
  const credentials = async () => {
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(password)
  }
  await credentials()
  const [registered, loggedIn] = await Promise.all([
    page.waitForResponse('**/api/auth/register'),
    page.waitForResponse('**/api/auth/login'),
    page.getByRole('button', { name: 'Create account' }).click(),
  ])
  expect(registered.status()).toBe(201)
  expect(loggedIn.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await heading('Sign in')
  await credentials()
  await page.getByLabel('Password').fill(crypto.randomUUID())
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('Check your email')
  await credentials()
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('link', { name: 'Simulator', exact: true }).click()
  const editor = page.getByLabel('Request JSON')
  const initial = await editor.inputValue()
  await editor.fill('{')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.getByRole('alert')).toContainText('Invalid JSON')
  await editor.fill(initial)
  async function send(path: string) {
    const response = page.waitForResponse(
      (r) => r.url().endsWith(path) && r.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Send request' }).click()
    expect((await response).status()).toBe(202)
    await expect(page.getByText('HTTP 202', { exact: true })).toBeVisible()
  }
  await send('/api/events')
  await send('/api/events')
  await page.getByRole('button', { name: 'Batch' }).click()
  await expect(
    page.getByText('POST /api/events/batch', { exact: true }),
  ).toBeVisible()
  await send('/api/events/batch')
  await expect(async () => {
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(page.locator('tbody tr')).toHaveCount(3, { timeout: 1500 })
  }).toPass({ timeout: 30000 })
  await capture('simulator')
  await page.getByRole('link', { name: 'Events', exact: true }).click()
  await heading('Event explorer')
  await expect(async () => {
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(page.locator('tbody tr')).toHaveCount(3, { timeout: 1800 })
  }).toPass({ timeout: 30000 })
  await page.getByLabel('Exact event type').fill('page.view')
  await page.getByRole('button', { name: 'Filter' }).click()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await page.getByRole('button', { name: 'page.view' }).first().click()
  await expect(page.locator('pre')).toContainText('/guides')
  await capture('explorer')
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await heading('Dashboard')
  await expect(async () => {
    await page.getByRole('button', { name: 'Refresh' }).first().click()
    await expect(page.locator('.stats strong').first()).toHaveText('3', {
      timeout: 1500,
    })
  }).toPass({ timeout: 35000, intervals: [1000, 2500, 4000] })
  await expect(page.locator('tbody tr')).toHaveCount(3)
  await expect(page.locator('.recharts-surface').first()).toBeVisible()
  await capture('dashboard')
  await page.getByRole('button', { name: 'Use dark theme' }).click()
  await page.getByRole('link', { name: 'Analytics' }).click()
  await expect(page.getByText('Actuator · UP')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await capture('analytics-dark')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390)
  await expect(page.getByRole('link', { name: 'Docs' })).toBeInViewport({ ratio: 1 })
  await capture('analytics-mobile')
  await page.clock.install()
  // The session began before the clock was installed. Reauthenticate to start its timer.
  await page.getByRole('button', { name: 'Sign out' }).click()
  await heading('Sign in')
  await credentials()
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible()
  await page.clock.fastForward(16 * 60 * 1000)
  await expect(page.getByText('Session expired. Sign in again.')).toBeVisible()
})
