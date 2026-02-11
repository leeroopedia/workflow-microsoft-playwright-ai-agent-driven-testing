/**
 * Zod schemas for agent.extract() operations.
 *
 * Defines reusable schemas that specify the shape of data the AI agent
 * should extract from pages. These schemas are passed to agent.extract()
 * to get typed, validated results.
 */

import { z } from 'zod';

/**
 * Schema for a single todo item.
 */
export const TodoItemSchema = z.object({
  text: z.string().describe('The text content of the todo item'),
  completed: z.boolean().describe('Whether the todo item is marked as complete'),
});

/**
 * Schema for a list of todo items.
 */
export const TodoListSchema = z.object({
  items: z.array(TodoItemSchema).describe('All todo items currently displayed'),
});

/**
 * Schema for the todo list summary/count information.
 */
export const TodoSummarySchema = z.object({
  total: z.number().describe('Total number of todo items'),
  active: z.number().describe('Number of active (incomplete) items'),
  completed: z.number().describe('Number of completed items'),
});

/**
 * Schema for a generic page heading and description.
 */
export const PageInfoSchema = z.object({
  title: z.string().describe('The main heading or title of the page'),
  description: z.string().optional().describe('A subtitle or description if present'),
});

/**
 * Schema for extracting link information.
 */
export const LinkListSchema = z.object({
  links: z.array(
    z.object({
      text: z.string().describe('The visible link text'),
      href: z.string().describe('The URL the link points to'),
    })
  ).describe('All visible links on the page'),
});

/**
 * Schema for extracting form field values.
 */
export const FormFieldsSchema = z.object({
  fields: z.array(
    z.object({
      label: z.string().describe('The label of the form field'),
      value: z.string().describe('The current value of the field'),
      type: z.string().describe('The input type (text, email, password, etc.)'),
    })
  ).describe('All visible form fields with their current values'),
});
