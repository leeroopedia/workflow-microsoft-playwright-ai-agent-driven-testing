/**
 * Tests for adding todo items using agent.perform().
 *
 * Demonstrates how the AI agent interprets natural language instructions
 * to interact with a TodoMVC application -- typing text, pressing keys,
 * and verifying the results.
 */

import { test, expect } from '../../src/fixtures/test-fixtures';

test.describe('Add todo items', () => {
  test('should add a single todo', async ({ agent }) => {
    await agent.perform('Type "Buy groceries" in the todo input field and press Enter');
    await agent.expect('The todo list contains an item "Buy groceries"');
  });

  test('should add multiple todos', async ({ agent }) => {
    await agent.perform('Add a todo item "Buy groceries"');
    await agent.perform('Add a todo item "Walk the dog"');
    await agent.perform('Add a todo item "Read a book"');
    await agent.expect('The todo list shows 3 items');
  });

  test('should not add empty todo', async ({ agent }) => {
    await agent.perform('Click the todo input field and press Enter without typing anything');
    await agent.expect('The todo list is empty');
  });

  test('should trim whitespace from todo text', async ({ agent }) => {
    await agent.perform('Type "  Clean the house  " in the todo input and press Enter');
    await agent.expect('The todo list contains "Clean the house" without extra spaces');
  });
});
