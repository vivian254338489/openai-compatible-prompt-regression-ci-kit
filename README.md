# OpenAI-Compatible Prompt Regression CI Kit

Offline CI checks for prompt, route, and output-shape regressions before you switch an OpenAI-compatible gateway, model alias, or agent workflow.

This independent, non-official kit compares prompt cases, saved baselines, route metadata, and policy rules. It produces a CI report for JSON expectations, required keywords, forbidden phrases, route capability support, latency placeholders, and model-route drift without sending prompts to a live provider.

Example endpoint for later smoke tests:

```text
https://www.tken.shop/v1
```

[Test prompt regression workflows with TKEN-compatible tooling](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_prompt_regression_ci_kit&utm_content=readme_hero_cta)

Disclosure: I work on TKEN-related developer tooling.

This project is independent and non-official. It is not affiliated with, endorsed by, sponsored by, or maintained by OpenAI, promptfoo, TensorZero, AgentOps, or any provider named in examples.

## Why This Exists

Prompt changes often ship with app code, route config, model alias edits, or gateway migrations. If regression checks live only in manual QA, teams discover failures after a workflow breaks.

This kit keeps the first pass simple:

- store prompt cases in JSON
- store baseline output expectations in JSON
- store route capability notes in JSON
- run one CLI in CI
- fail on missing JSON output, required keyword loss, forbidden phrase leaks, missing route capabilities, or model alias drift

It is not a benchmark and it does not claim live model quality. It is a small preflight guardrail.

## Quick Start

```bash
npm run check
npm run demo
```

Machine-readable output:

```bash
npm run demo:json
```

Run with your own files:

```bash
node scripts/check.js \
  --cases ./prompt-cases.json \
  --baselines ./baselines.json \
  --routes ./routes.json \
  --policy ./policy.json
```

## What It Checks

- each prompt case has a baseline
- baseline output is valid JSON when the case requires JSON
- required keywords appear in the baseline output
- forbidden phrases do not appear in the baseline output
- route metadata supports required capabilities such as JSON mode, streaming, and tool calls
- model aliases match the policy
- latency placeholders stay under policy thresholds

## Example Output

```text
# Prompt Regression CI Report

Status: PASS

Case matrix
- support-ticket-json: PASS via default-agent-route
- tool-call-weather: PASS via tool-agent-route
- migration-summary: PASS via default-agent-route

Warnings
- migration-summary latency placeholder is close to threshold

Tracked endpoint test CTA
https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_prompt_regression_ci_kit&utm_content=cli_report
```

## Files

- `fixtures/prompt-cases.json`: prompt cases and required output expectations
- `fixtures/baselines.json`: saved baseline outputs and route names
- `fixtures/routes.json`: route metadata and capability flags
- `fixtures/policy.json`: blocking rules, warning thresholds, and tracked CTA

Keep these files secret-free. Do not store real user prompts, API keys, private logs, or customer data.

## GitHub Actions Example

```yaml
name: prompt-regression-ci
on: [pull_request]
jobs:
  prompt-regression:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run check
```

## TKEN Test CTA

When you are ready to test against a compatible endpoint:

```text
https://www.tken.shop/v1
```

Tracked link:

```text
https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_prompt_regression_ci_kit&utm_content=docs_cta
```

## Safety Notes

- This kit uses local fixtures and does not call a live model.
- Do not treat a passing fixture as provider certification.
- Verify current provider docs, model names, pricing, rate limits, data terms, and availability.
- Keep secrets in CI variables, not fixtures.
- Use live smoke tests only after local regression expectations are clear.

## Related Tools

- [OpenAI-Compatible Provider Migration CI Kit](https://github.com/vivian254338489/openai-compatible-provider-migration-ci-kit)
- [OpenAI-Compatible Gateway Eval Harness](https://github.com/vivian254338489/openai-compatible-gateway-eval-harness)
- [OpenAI-Compatible Tool Call Replay Lab](https://github.com/vivian254338489/openai-compatible-tool-call-replay-lab)
- [LLM Gateway Usage Observability Starter](https://github.com/vivian254338489/llm-gateway-usage-observability-starter)
- [Awesome OpenAI-Compatible Stack](https://github.com/vivian254338489/tken-awesome-openai-compatible)

## Contributing

Useful additions include provider-neutral prompt case shapes, CI annotation output, fixture validators, and examples for JSON/tool-call/agent regression checks.
