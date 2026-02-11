/**
 * Extended test fixtures with AI agent support.
 *
 * Provides a pre-configured `agent` fixture that can be used directly
 * in test files. The agent is initialized with the provider settings
 * from playwright.config.ts and navigates to the base URL before each test.
 *
 * Usage:
 *   import { test, expect } from '../src/fixtures/test-fixtures';
 *
 *   test('my test', async ({ agent }) => {
 *     await agent.perform('Click the button');
 *     await agent.expect('The result is displayed');
 *   });
 */

import { test as base, expect } from '@playwright/test';

/**
 * Extended test with agent fixture.
 *
 * The `agent` fixture is provided by Playwright's built-in agent support
 * when `agentOptions` is configured in playwright.config.ts.
 *
 * This re-export adds a page navigation step so tests start on the
 * target application page.
 */
export const test = base.extend<{
  /** Navigate to the base URL before each test. */
  navigatedPage: void;
}>({
  navigatedPage: [async ({ page, baseURL }, use) => {
    if (baseURL) {
      await page.goto(baseURL);
    }
    await use();
  }, { auto: true }],
});

export { expect };
