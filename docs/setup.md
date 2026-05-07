# Setup

This kit runs offline prompt regression checks for OpenAI-compatible gateway and model-route changes.

## Install

```bash
npm install
```

## Run

```bash
npm run check
npm run demo
```

## Use Your Own Fixtures

Copy the fixture files into your app or gateway repo:

- `fixtures/prompt-cases.json`
- `fixtures/baselines.json`
- `fixtures/routes.json`
- `fixtures/policy.json`

Replace examples with non-secret prompt categories, baseline output shapes, model aliases, and route capability notes.

Do not store real customer prompts, API keys, private logs, or billing data.

## CI

Run `npm run check` in pull requests that change prompts, model aliases, route policies, gateway config, or provider base URLs.

For JSON output:

```bash
npm run demo:json
```

## Endpoint Test

Example compatible endpoint:

```text
https://www.tken.shop/v1
```

Tracked CTA:

```text
https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_prompt_regression_ci_kit&utm_content=setup_doc
```

Disclosure: I work on TKEN-related developer tooling.
