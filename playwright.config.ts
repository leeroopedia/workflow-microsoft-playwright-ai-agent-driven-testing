/**
 * Playwright configuration for AI agent-driven testing.
 *
 * Configures both the test runner and the AI agent LLM provider.
 * The agent uses the configured LLM to interpret natural language
 * instructions and translate them into browser actions.
 */

import { defineConfig, devices } from '@playwright/test';
import { getProviderConfig } from './config/agent-providers';

const provider = getProviderConfig();

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  timeout: 120_000,

  use: {
    baseURL: 'https://demo.playwright.dev/todomvc',
    trace: 'retain-on-failure',
    agentOptions: {
      provider,
      limits: {
        maxActions: 10,
        maxActionRetries: 3,
      },
    },
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
