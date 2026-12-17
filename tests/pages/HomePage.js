export class HomePage {
  constructor(page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1 })
    this.main = page.getByRole('main')
    this.themeSwitch = page.getByRole('switch', { name: 'Dark mode' })
  }

  open() {
    return this.page.goto('/')
  }

  toggleTheme() {
    return this.themeSwitch.click()
  }

  profileCard(name) {
    const button = this.page.getByRole('button', { name, exact: true })
    return { button, details: button.locator('.card-details') }
  }
}
