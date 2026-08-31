import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	use: { baseURL: 'http://127.0.0.1:4321' },
	webServer: {
		command: 'node scripts/serve-dist.mjs',
		url: 'http://127.0.0.1:4321',
		reuseExistingServer: false,
	},
	projects: [{ name: 'webkit-mobile', use: { ...devices['iPhone 13'], browserName: 'webkit' } }],
});
