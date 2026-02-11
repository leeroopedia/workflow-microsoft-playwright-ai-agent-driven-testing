/**
 * Tests demonstrating agent.extract() for structured data extraction.
 *
 * Shows how the AI agent reads page content and returns typed data
 * matching a Zod schema. Extracted data can then be used for assertions
 * or further test logic.
 */

import { test, expect } from '../../src/fixtures/test-fixtures';
import { TodoListSchema, TodoSummarySchema } from '../../src/utils/schemas';

test.describe('Extract data with agent.extract()', () => {
  test.beforeEach(async ({ agent }) => {
    await agent.perform('Add a todo "Buy groceries"');
    await agent.perform('Add a todo "Walk the dog"');
    await agent.perform('Add a todo "Read a book"');
    await agent.perform('Complete the "Walk the dog" todo');
  });

  test('should extract todo list items', async ({ agent }) => {
    const { result } = await agent.extract(
      'Get all todo items with their text and completion status',
      TodoListSchema
    );

    expect(result.items).toHaveLength(3);
    expect(result.items[0].text).toBe('Buy groceries');
    expect(result.items[0].completed).toBe(false);
    expect(result.items[1].text).toBe('Walk the dog');
    expect(result.items[1].completed).toBe(true);
    expect(result.items[2].text).toBe('Read a book');
    expect(result.items[2].completed).toBe(false);
  });

  test('should extract todo summary counts', async ({ agent }) => {
    const { result } = await agent.extract(
      'Count the total, active, and completed todo items',
      TodoSummarySchema
    );

    expect(result.total).toBe(3);
    expect(result.active).toBe(2);
    expect(result.completed).toBe(1);
  });

  test('should extract data after filtering', async ({ agent }) => {
    await agent.perform('Click the "Active" filter');

    const { result } = await agent.extract(
      'Get all visible todo items with their text and completion status',
      TodoListSchema
    );

    expect(result.items).toHaveLength(2);
    expect(result.items.every(item => !item.completed)).toBe(true);
  });
});
