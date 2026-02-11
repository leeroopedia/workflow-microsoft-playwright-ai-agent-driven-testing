# Playwright AI Agent-Driven Testing

> Write browser tests using natural language instructions powered by LLMs, replacing explicit selectors and action code with human-readable commands.

## Overview

### What is this?

Playwright AI Agent-Driven Testing lets you write end-to-end browser tests using plain English instead of code. Instead of writing `page.getByRole('button').click()`, you write `agent.perform('Click the submit button')`. An AI model interprets your instructions, examines the page, and executes the right browser actions automatically.

### Why use this?

Writing and maintaining browser test selectors is tedious and fragile. When the UI changes, selectors break. AI agent testing solves this by describing *what* to do rather than *how* to do it. The AI reads the page like a human would and figures out the right elements to interact with. This makes tests more resilient to UI changes and faster to write.

### When to use this?

Use AI agent-driven testing when:

- You want to write tests quickly using natural language descriptions
- Your UI changes frequently and selector-based tests are hard to maintain
- You're testing complex flows where writing explicit selectors is impractical
- You want to combine AI-driven actions with traditional Playwright assertions

**Example use cases:**

- Testing a multi-step checkout flow: `agent.perform('Fill in shipping address and proceed to payment')`
- Verifying dynamic content: `agent.expect('The order confirmation shows the correct total')`
- Extracting data for validation: `agent.extract('Get the list of items in the cart', schema)`

---

## Quick Start

### Prerequisites

- Node.js 18+
- An LLM API key (Anthropic, OpenAI, or Google)
- Playwright browsers installed

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-microsoft-playwright-ai-agent-driven-testing.git
cd workflow-microsoft-playwright-ai-agent-driven-testing
npm install
npx playwright install
```

### Set your API key

```bash
# Anthropic (recommended)
export ANTHROPIC_API_KEY="your-api-key"

# Or OpenAI
export OPENAI_API_KEY="your-api-key"
```

### Run the example tests

```bash
# Run all AI agent tests
npx playwright test

# Run with visible browser
npx playwright test --headed

# Run a specific test file
npx playwright test tests/perform/add-todo.spec.ts
```

---

## Project Structure

```
workflow-microsoft-playwright-ai-agent-driven-testing/
├── README.md
├── package.json
├── playwright.config.ts          # Playwright + agent configuration
├── config/
│   └── agent-providers.ts        # LLM provider configuration helpers
├── src/
│   ├── agent/
│   │   └── setup.ts              # Agent fixture setup and extensions
│   ├── fixtures/
│   │   └── test-fixtures.ts      # Extended test fixtures with agent support
│   └── utils/
│       └── schemas.ts            # Zod schemas for data extraction
├── tests/
│   ├── perform/                  # Tests using agent.perform() for actions
│   │   ├── add-todo.spec.ts
│   │   └── complete-todo.spec.ts
│   ├── expect/                   # Tests using agent.expect() for assertions
│   │   └── verify-state.spec.ts
│   └── extract/                  # Tests using agent.extract() for data
│       └── extract-data.spec.ts
├── examples/
│   └── mixed-approach.spec.ts    # Combining agent + traditional Playwright
├── scripts/
│   ├── run-tests.sh              # Main test runner script
│   └── validate-setup.ts         # Validate environment configuration
└── .gitignore
```

**Why this structure?** The repository is organized around the three core agent operations (`perform`, `expect`, `extract`), making it easy to find examples of each. Shared configuration lives in `src/` while runnable tests live in `tests/`. This mirrors how a real project would organize AI agent tests alongside its application code.

---

## Configuration

### Playwright Config

The `playwright.config.ts` file configures both the test runner and the AI agent provider.

### Key Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `provider.api` | LLM provider (`anthropic`, `openai`, `google`) | `anthropic` |
| `provider.model` | Model name (e.g., `claude-sonnet-4-5`) | Provider-dependent |
| `provider.apiKey` | API key (usually from environment variable) | `undefined` |
| `provider.apiEndpoint` | Custom API endpoint URL | Provider default |
| `limits.maxActions` | Maximum browser actions per `perform()` call | `10` |
| `limits.maxActionRetries` | Retries per failed action | `3` |
| `limits.maxTokens` | Token budget per agent call | `undefined` (unlimited) |
| `secrets` | Key-value pairs redacted from page snapshots | `{}` |
| `systemPrompt` | Custom system prompt to guide agent behavior | `undefined` |

### Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | API key for Anthropic Claude models |
| `OPENAI_API_KEY` | API key for OpenAI models |
| `GOOGLE_API_KEY` | API key for Google models |
| `AGENT_MODEL` | Override the model name at runtime |

---

## Detailed Usage

### Step 1: Configure the AI Agent Provider

Set your LLM credentials in `playwright.config.ts` or through environment variables:

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    // Agent options applied to all tests
    agentOptions: {
      provider: {
        api: 'anthropic',
        apiKey: process.env.ANTHROPIC_API_KEY,
        model: 'claude-sonnet-4-5',
      },
    },
  },
});
```

### Step 2: Write Tests with the Agent Fixture

Use the `agent` fixture in your tests:

```typescript
import { test } from '../src/fixtures/test-fixtures';

test('add a new todo item', async ({ agent }) => {
  await agent.perform('Add a todo item called "Buy groceries"');
  await agent.expect('The todo list contains "Buy groceries"');
});
```

### Step 3: Use `agent.perform()` for Actions

`perform()` accepts natural language instructions for browser actions:

```typescript
await agent.perform('Click the "Sign In" button');
await agent.perform('Fill in the email field with "user@example.com"');
await agent.perform('Select "Express" from the shipping dropdown');
await agent.perform('Check the "I agree to terms" checkbox');
```

The agent captures a page snapshot, sends it to the LLM, and executes the generated actions (click, fill, type, press key, etc.).

### Step 4: Use `agent.expect()` for Assertions

`expect()` verifies page state using natural language:

```typescript
await agent.expect('The login form is visible');
await agent.expect('The error message says "Invalid password"');
await agent.expect('The cart shows 3 items');
await agent.expect('The page URL contains "/dashboard"');
```

If the expectation fails, the test throws with a descriptive error from the AI.

### Step 5: Use `agent.extract()` for Data Extraction

`extract()` retrieves structured data from the page:

```typescript
import { z } from 'zod';

const todoSchema = z.object({
  items: z.array(z.object({
    text: z.string(),
    completed: z.boolean(),
  })),
});

const { result } = await agent.extract(
  'Get all todo items with their completion status',
  todoSchema
);

console.log(result.items);
// [{ text: "Buy groceries", completed: false }, ...]
```

### Step 6: Run and Analyze Results

```bash
# Run tests
npx playwright test

# Run with trace recording for debugging
npx playwright test --trace on

# View the trace (includes agent action logs)
npx playwright show-trace test-results/trace.zip

# Run with specific agent mode
npx playwright test --run-agents all      # Always use LLM (no cache)
npx playwright test --run-agents missing  # Use cache, fill gaps with LLM
npx playwright test --run-agents none     # Cache only, no LLM calls
```

### Advanced Options

**Custom system prompt:**
```typescript
test.use({
  agentOptions: {
    systemPrompt: 'You are testing an e-commerce application. Always verify prices include tax.',
  },
});
```

**Mixing agent and traditional Playwright:**
```typescript
test('hybrid approach', async ({ page, agent }) => {
  await page.goto('https://example.com');
  await agent.perform('Log in with the test credentials');
  // Use traditional Playwright for precise assertions
  await expect(page.getByRole('heading')).toHaveText('Dashboard');
  // Use agent for complex interactions
  await agent.perform('Navigate to settings and enable dark mode');
});
```

**Redacting secrets from snapshots:**
```typescript
test.use({
  agentOptions: {
    secrets: {
      password: 'my-secret-password',
      apiToken: 'tok_12345',
    },
  },
});
```

---

## Development

### Running Tests

```bash
# Run all tests
npx playwright test

# Run specific test directory
npx playwright test tests/perform/
npx playwright test tests/expect/
npx playwright test tests/extract/

# Run with debug mode
npx playwright test --debug
```

### Validating Setup

```bash
npx tsx scripts/validate-setup.ts
```

This checks that your environment has the required API keys and Playwright browsers installed.

---

## How It Works

The AI agent testing system follows this execution flow:

1. **Snapshot**: The agent captures an accessibility snapshot (ARIA tree) of the current page
2. **Reason**: The snapshot and your instruction are sent to the LLM
3. **Plan**: The LLM decides which browser actions to execute (click, fill, type, etc.)
4. **Execute**: Actions are validated against Zod schemas and executed via Playwright
5. **Verify**: The agent captures a new snapshot and checks if the task is complete
6. **Loop**: Steps 2-5 repeat until the task succeeds or limits are reached

Actions are cached after successful runs, so subsequent test executions can replay without making LLM API calls (controlled via `--run-agents` flag).

---

## References

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Playwright GitHub Repository](https://github.com/microsoft/playwright)
- [Playwright AI Testing Guide](https://playwright.dev/docs/ai)

---

## License

This project is licensed under the Apache-2.0 License. See [LICENSE](LICENSE) for details.
