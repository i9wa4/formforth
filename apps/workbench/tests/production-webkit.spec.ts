import { expect, test } from '@playwright/test';
const articlePath = '/articles/2026-08-28-welcome-to-the-workbench/';
test('an article opens at the top after production CSS is ready', async ({ page }) => {
	await page.goto(articlePath);
	await expect(page.locator('h1')).toHaveText('Welcome to the Workbench');
	await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).margin)).toBe('0px');
	expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
test('mobile WebKit can navigate from an article to the article index', async ({ page }) => {
	await page.goto(articlePath);
	await expect(page.getByRole('navigation', { name: 'Table of contents' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Stable public identifiers' })).toBeVisible();
	await page.getByRole('link', { name: 'Articles' }).click();
	await expect(page).toHaveURL('/articles/');
	await expect(page.getByRole('heading', { name: 'Articles' })).toBeVisible();
});
