/**
 * Agent setup utilities.
 *
 * Provides helper functions for configuring and initializing the AI agent
 * within Playwright tests. Handles provider resolution, option merging,
 * and common agent configuration patterns.
 */

import type { Page } from '@playwright/test';

export interface AgentOptions {
  provider?: {
    api: string;
    apiKey: string;
    model: string;
    apiEndpoint?: string;
    apiTimeout?: number;
  };
  limits?: {
    maxActions?: number;
    maxActionRetries?: number;
    maxTokens?: number;
  };
  secrets?: Record<string, string>;
  systemPrompt?: string;
}

/**
 * Merge two agent option objects, with overrides taking precedence.
 * Nested objects (provider, limits, secrets) are shallow-merged.
 */
export function mergeAgentOptions(
  base: AgentOptions,
  overrides: Partial<AgentOptions>
): AgentOptions {
  return {
    ...base,
    ...overrides,
    provider: {
      ...base.provider,
      ...overrides.provider,
    } as AgentOptions['provider'],
    limits: {
      ...base.limits,
      ...overrides.limits,
    },
    secrets: {
      ...base.secrets,
      ...overrides.secrets,
    },
  };
}

/**
 * Create an agent instance from a page with the given options.
 * This is a convenience wrapper around page.agent().
 */
export async function createAgent(page: Page, options: AgentOptions) {
  return page.agent(options);
}

/**
 * Validate that required agent options are present.
 * Throws descriptive errors for missing configuration.
 */
export function validateAgentOptions(options: AgentOptions): void {
  if (!options.provider) {
    throw new Error('Agent requires a provider configuration. Set provider.api and provider.apiKey.');
  }
  if (!options.provider.apiKey) {
    throw new Error(
      `Agent provider "${options.provider.api}" requires an API key. ` +
      'Set the appropriate environment variable (e.g., ANTHROPIC_API_KEY).'
    );
  }
  if (!options.provider.model) {
    throw new Error(
      `Agent provider "${options.provider.api}" requires a model name. ` +
      'Set provider.model in your configuration.'
    );
  }
}
