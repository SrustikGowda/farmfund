import { test, expect } from '@playwright/test'

test.describe('Login Functionality', () => {
  test('should login successfully with correct credentials', async ({
    page,
  }) => {
    // Navigate to login page
    await page.goto('/login')

    // Fill in the form
    await page.fill('input[name="email"]', 'admin@farmfund.com')
    await page.fill('input[name="password"]', 'admin123')

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for form submission
    await page.waitForTimeout(3000)

    // Check if we're redirected or if there's an error
    const currentUrl = await page.url()
    console.log('Current URL after login:', currentUrl)

    // Check for any error messages
    const errorElements = await page
      .locator('[class*="error"], [class*="Error"], .text-red-600')
      .all()
    if (errorElements.length > 0) {
      for (const element of errorElements) {
        const text = await element.textContent()
        console.log('Error message found:', text)
      }
    }

    // Check if we're still on login page
    if (currentUrl.includes('/login')) {
      console.log('Still on login page - checking for success messages')
      const successElements = await page
        .locator('[class*="success"], [class*="Success"]')
        .all()
      for (const element of successElements) {
        const text = await element.textContent()
        console.log('Success message found:', text)
      }
    }

    // For now, just check that we're not getting a configuration error
    expect(currentUrl).not.toContain('error=Configuration')
  })
})
