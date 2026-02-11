/**
 * Example: Combining AI agent with traditional Playwright API.
 *
 * Demonstrates a hybrid testing approach where agent calls handle
 * complex interactions while traditional Playwright assertions provide
 * precise, deterministic checks. This is useful when you want the
 * flexibility of AI for navigation and interaction, but the reliability
 * of explicit assertions for critical verifications.
 */

import { test, expect } from '@playwright/test';
import { z } from 'zod';

test.describe('Mixed agent and Playwright approach', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc');
  });

  test('use agent for interaction, Playwright for assertion', async ({ page, agent }) => {
    // Agent handles the interaction (no need to find selectors)
    await agent.perform('Add three todo items: "First", "Second", "Third"');

    // Traditional Playwright for precise assertions
    const todoItems = page.getByTestId('todo-title');
    await expect(todoItems).toHaveCount(3);
    await expect(todoItems.nth(0)).toHaveText('First');
    await expect(todoItems.nth(1)).toHaveText('Second');
    await expect(todoItems.nth(2)).toHaveText('Third');
  });

  test('use agent for complex flow, extract for data', async ({ agent }) => {
    // Agent performs a multi-step workflow
    await agent.perform('Add "Task A" and "Task B" to the todo list');
    await agent.perform('Complete "Task A"');
    await agent.perform('Click the "Active" filter');

    // Extract structured data for programmatic checks
    const schema = z.object({
      visibleItems: z.array(z.string()),
      activeCount: z.number(),
    });

    const { result } = await agent.extract(
      'Get the visible todo item names and the active item count from the footer',
      schema
    );

    expect(result.visibleItems).toEqual(['Task B']);
    expect(result.activeCount).toBe(1);
  });

  test('use Playwright for setup, agent for verification', async ({ page, agent }) => {
    // Traditional Playwright for fast, reliable setup
    const input = page.getByPlaceholder('What needs to be done?');
    await input.fill('Automated item');
    await input.press('Enter');

    // Agent verifies the result in natural language
    await agent.expect('The todo list contains one item called "Automated item"');
    await agent.expect('The footer shows "1 item left"');
  });
});
