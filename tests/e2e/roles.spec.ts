import { test, expect } from '@playwright/test'

test.describe('Role List', () => {
  test('deve carregar a página de roles e exibir o título', async ({ page }) => {
    await page.goto('/roles')
    await expect(page.locator('h1.page-title')).toBeVisible()
  })
})