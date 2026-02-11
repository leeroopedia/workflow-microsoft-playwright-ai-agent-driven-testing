/**
 * LLM provider configuration for the AI agent.
 *
 * Reads provider settings from environment variables and returns
 * a configuration object suitable for Playwright's agent options.
 *
 * Supported providers:
 *   - Anthropic (Claude models)
 *   - OpenAI (GPT models)
 *   - Google (Gemini models)
 */

export type ProviderApi = 'anthropic' | 'openai' | 'openai-compatible' | 'google';

export interface ProviderConfig {
  api: ProviderApi;
  apiKey: string;
  model: string;
  apiEndpoint?: string;
  apiTimeout?: number;
}

const PROVIDER_DEFAULTS: Record<string, { api: ProviderApi; model: string; envKey: string }> = {
  anthropic: {
    api: 'anthropic',
    model: 'claude-sonnet-4-5',
    envKey: 'ANTHROPIC_API_KEY',
  },
  openai: {
    api: 'openai',
    model: 'gpt-4o',
    envKey: 'OPENAI_API_KEY',
  },
  google: {
    api: 'google',
    model: 'gemini-2.5-flash',
    envKey: 'GOOGLE_API_KEY',
  },
};

/**
 * Detect which LLM provider to use based on available environment variables.
 *
 * Priority: AGENT_PROVIDER env var > first available API key.
 *
 * @returns ProviderConfig ready for use in playwright.config.ts
 * @throws Error if no API key is found
 */
export function getProviderConfig(): ProviderConfig {
  const explicitProvider = process.env.AGENT_PROVIDER;
  const modelOverride = process.env.AGENT_MODEL;
  const endpointOverride = process.env.AGENT_API_ENDPOINT;

  if (explicitProvider) {
    const defaults = PROVIDER_DEFAULTS[explicitProvider];
    if (!defaults) {
      throw new Error(
        `Unknown provider "${explicitProvider}". Supported: ${Object.keys(PROVIDER_DEFAULTS).join(', ')}`
      );
    }
    const apiKey = process.env[defaults.envKey];
    if (!apiKey) {
      throw new Error(
        `Provider "${explicitProvider}" selected but ${defaults.envKey} is not set.`
      );
    }
    return {
      api: defaults.api,
      apiKey,
      model: modelOverride ?? defaults.model,
      ...(endpointOverride && { apiEndpoint: endpointOverride }),
    };
  }

  // Auto-detect from available API keys
  for (const [, defaults] of Object.entries(PROVIDER_DEFAULTS)) {
    const apiKey = process.env[defaults.envKey];
    if (apiKey) {
      return {
        api: defaults.api,
        apiKey,
        model: modelOverride ?? defaults.model,
        ...(endpointOverride && { apiEndpoint: endpointOverride }),
      };
    }
  }

  throw new Error(
    'No LLM API key found. Set one of: ANTHROPIC_API_KEY, OPENAI_API_KEY, or GOOGLE_API_KEY'
  );
}

/**
 * Build a provider config for a specific provider, useful for per-test overrides.
 */
export function createProviderConfig(
  api: ProviderApi,
  apiKey: string,
  model?: string,
  apiEndpoint?: string
): ProviderConfig {
  const defaults = PROVIDER_DEFAULTS[api];
  return {
    api,
    apiKey,
    model: model ?? defaults?.model ?? 'unknown',
    ...(apiEndpoint && { apiEndpoint }),
  };
}
