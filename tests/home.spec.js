import { expect, test } from '@playwright/test'

test('the home page loads and switches between light and dark mode', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  const toggle = page.getByRole('switch', { name: 'Dark mode' })
  const main = page.getByRole('main')
  await expect(main).toHaveAttribute('data-theme', 'light')
  await toggle.click()
  await expect(toggle).toBeChecked()
  await expect(main).toHaveAttribute('data-theme', 'dark')
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await expect(main).toHaveAttribute('data-theme', 'light')
})

test('profile cards expand and collapse on a phone-sized screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  for (const name of ['About me', 'Projects', 'Interests', 'Experience']) {
    const card = page.getByRole('button', { name, exact: true })
    await expect(card).toHaveAttribute('aria-expanded', 'false')
    await card.click()
    await expect(card).toHaveAttribute('aria-expanded', 'true')
    await expect(card).toHaveAccessibleDescription(/\S/)
    await expect(card.locator('.card-details')).toBeVisible()
    await card.click()
    await expect(card).toHaveAttribute('aria-expanded', 'false')
    await expect(card.locator('.card-details')).toBeHidden()
  }
})
