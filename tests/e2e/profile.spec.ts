import { test, expect } from '@playwright/test'

test.describe('Profile', () => {
  test('deve carregar a página de perfil e exibir o título', async ({ page }) => {
    await page.goto('/profile')
    await expect(page.locator('h1.page-title')).toBeVisible()
  })
})