/**
 * Tests for completing and uncompleting todo items using agent.perform().
 *
 * Demonstrates toggle interactions where the AI agent clicks checkboxes
 * and verifies visual state changes (strikethrough, completed styling).
 */

import { test, expect } from '../../src/fixtures/test-fixtures';

test.describe('Complete todo items', () => {
  test.beforeEach(async ({ agent }) => {
    await agent.perform('Add a todo item "Buy groceries"');
    await agent.perform('Add a todo item "Walk the dog"');
  });

  test('should complete a single todo', async ({ agent }) => {
    await agent.perform('Click the checkbox next to "Buy groceries"');
    await agent.expect('The "Buy groceries" todo is marked as completed');
    await agent.expect('The "Walk the dog" todo is still active');
  });

  test('should uncomplete a todo', async ({ agent }) => {
    await agent.perform('Click the checkbox next to "Buy groceries" to complete it');
    await agent.expect('"Buy groceries" is completed');
    await agent.perform('Click the checkbox next to "Buy groceries" again to uncomplete it');
    await agent.expect('"Buy groceries" is active again');
  });

  test('should complete all todos using toggle-all', async ({ agent }) => {
    await agent.perform('Click the toggle-all checkbox to mark all items as complete');
    await agent.expect('All todo items are marked as completed');
  });

  test('should show correct active count after completing', async ({ agent }) => {
    await agent.perform('Complete the "Buy groceries" todo');
    await agent.expect('The footer shows "1 item left"');
  });
});
