import { test, expect } from '@playwright/test'

test.describe('Home', () => {
  test('deve carregar a página inicial e exibir o título', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1.page-title')).toBeVisible()
  })
})