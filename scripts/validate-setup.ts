#!/usr/bin/env npx tsx
/**
 * Validate environment setup for AI agent-driven testing.
 *
 * Checks that all prerequisites are met:
 *   - Node.js version
 *   - LLM API key availability
 *   - Playwright installation
 *   - Browser availability
 *
 * Usage:
 *   npx tsx scripts/validate-setup.ts
 *   npm run validate
 */

import { execSync } from 'child_process';

interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
}

const results: CheckResult[] = [];

function check(name: string, fn: () => string): void {
  try {
    const message = fn();
    results.push({ name, passed: true, message });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    results.push({ name, passed: false, message });
  }
}

// Check Node.js version
check('Node.js version', () => {
  const version = process.version;
  const major = parseInt(version.slice(1).split('.')[0], 10);
  if (major < 18) {
    throw new Error(`Node.js 18+ required, found ${version}`);
  }
  return `${version} (OK)`;
});

// Check LLM API keys
check('LLM API key', () => {
  const providers: Record<string, string> = {
    ANTHROPIC_API_KEY: 'Anthropic',
    OPENAI_API_KEY: 'OpenAI',
    GOOGLE_API_KEY: 'Google',
  };

  const found: string[] = [];
  for (const [envVar, name] of Object.entries(providers)) {
    if (process.env[envVar]) {
      found.push(`${name} (${envVar})`);
    }
  }

  if (found.length === 0) {
    throw new Error(
      'No API key found. Set one of: ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_API_KEY'
    );
  }

  return `Found: ${found.join(', ')}`;
});

// Check Playwright installation
check('Playwright installed', () => {
  try {
    const version = execSync('npx playwright --version 2>&1', { encoding: 'utf-8' }).trim();
    return version;
  } catch {
    throw new Error('Playwright not found. Run: npm install && npx playwright install');
  }
});

// Check browsers installed
check('Browsers installed', () => {
  try {
    const output = execSync('npx playwright install --dry-run 2>&1', {
      encoding: 'utf-8',
      timeout: 15_000,
    });
    if (output.includes('already installed')) {
      return 'Browsers are installed';
    }
    return 'Browsers may need installation. Run: npx playwright install';
  } catch {
    return 'Could not verify browser installation (non-critical)';
  }
});

// Print results
console.log('\n  Setup Validation Results\n');

let allPassed = true;
for (const result of results) {
  const icon = result.passed ? '[PASS]' : '[FAIL]';
  console.log(`  ${icon} ${result.name}: ${result.message}`);
  if (!result.passed) allPassed = false;
}

console.log('');

if (allPassed) {
  console.log('  All checks passed. Ready to run tests!\n');
  process.exit(0);
} else {
  console.log('  Some checks failed. Please fix the issues above.\n');
  process.exit(1);
}
