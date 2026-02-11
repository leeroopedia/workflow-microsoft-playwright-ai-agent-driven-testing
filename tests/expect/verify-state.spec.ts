/**
 * Tests demonstrating agent.expect() for page state verification.
 *
 * Shows how the AI agent evaluates natural language expectations against
 * the current page state, including visibility checks, text content
 * verification, and UI state assertions.
 */

import { test, expect } from '../../src/fixtures/test-fixtures';

test.describe('Verify page state with agent.expect()', () => {
  test('should verify initial empty state', async ({ agent }) => {
    await agent.expect('The page shows a TodoMVC application');
    await agent.expect('There is an input field for adding new todos');
    await agent.expect('The todo list is empty with no items displayed');
  });

  test('should verify todo list state after adding items', async ({ agent }) => {
    await agent.perform('Add a todo "Learn Playwright"');
    await agent.perform('Add a todo "Write tests"');

    await agent.expect('The todo list displays exactly 2 items');
    await agent.expect('"Learn Playwright" appears before "Write tests" in the list');
    await agent.expect('The footer shows "2 items left"');
  });

  test('should verify filter states', async ({ agent }) => {
    await agent.perform('Add a todo "Active task"');
    await agent.perform('Add a todo "Done task"');
    await agent.perform('Complete the "Done task" todo');

    await agent.perform('Click the "Active" filter');
    await agent.expect('Only "Active task" is visible in the list');

    await agent.perform('Click the "Completed" filter');
    await agent.expect('Only "Done task" is visible in the list');

    await agent.perform('Click the "All" filter');
    await agent.expect('Both "Active task" and "Done task" are visible');
  });

  test('should verify the clear completed button', async ({ agent }) => {
    await agent.perform('Add a todo "Task to complete"');
    await agent.perform('Complete the "Task to complete" todo');
    await agent.expect('A "Clear completed" button is visible');
    await agent.perform('Click "Clear completed"');
    await agent.expect('The todo list is empty');
  });
});
