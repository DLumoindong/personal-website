import { expect, test } from '@playwright/test'
import { HomePage } from './pages/HomePage.js'

test('the home page loads and switches between light and dark mode', async ({ page }) => {
  const home = new HomePage(page)
  await home.open()
  await expect(home.heading).toBeVisible()

  await expect(home.main).toHaveAttribute('data-theme', 'light')
  await home.toggleTheme()
  await expect(home.themeSwitch).toBeChecked()
  await expect(home.main).toHaveAttribute('data-theme', 'dark')
  await home.toggleTheme()
  await expect(home.themeSwitch).not.toBeChecked()
  await expect(home.main).toHaveAttribute('data-theme', 'light')
})

test('profile cards expand and collapse on a phone-sized screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const home = new HomePage(page)
  await home.open()

  for (const name of ['About me', 'Projects', 'Interests', 'Experience']) {
    const { button, details } = home.profileCard(name)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(button).toHaveAccessibleDescription(/\S/)
    await expect(details).toBeVisible()
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(details).toBeHidden()
  }
})
