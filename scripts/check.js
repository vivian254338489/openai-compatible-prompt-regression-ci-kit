#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = parseArgs(process.argv.slice(2));
const cases = readJson(args.cases ?? "fixtures/prompt-cases.json").cases ?? [];
const baselines = readJson(args.baselines ?? "fixtures/baselines.json").outputs ?? [];
const routes = readJson(args.routes ?? "fixtures/routes.json").routes ?? [];
const policy = readJson(args.policy ?? "fixtures/policy.json");
const format = args.format ?? "text";

const report = buildReport({ cases, baselines, routes, policy });

if (format === "json") {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(renderText(report));
}

process.exitCode = report.blocking.length > 0 ? 1 : 0;

function parseArgs(raw) {
  const parsed = {};
  for (let i = 0; i < raw.length; i += 1) {
    const token = raw[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = raw[i + 1];
    if (!next || next.startsWith("--")) {
      parsed[key] = true;
    } else {
      parsed[key] = next;
      i += 1;
    }
  }
  return parsed;
}

function readJson(filePath) {
  const resolved = path.resolve(filePath);
  try {
    return JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch (error) {
    console.error(`Failed to read JSON: ${resolved}`);
    console.error(error.message);
    process.exit(1);
  }
}

function buildReport({ cases, baselines, routes, policy }) {
  const blocking = [];
  const warnings = [];
  const matrix = [];

  const baselineByCase = new Map(baselines.map((baseline) => [baseline.caseId, baseline]));
  const routeByName = new Map(routes.map((route) => [route.name, route]));

  for (const testCase of cases) {
    const baseline = baselineByCase.get(testCase.id);
    const route = routeByName.get(testCase.route);
    const caseBlocking = [];
    const caseWarnings = [];

    if (!baseline) {
      const message = `missing baseline for case: ${testCase.id}`;
      if (policy.requireBaselineForEveryCase) caseBlocking.push(message);
      else caseWarnings.push(message);
    }

    if (!route) {
      caseBlocking.push(`missing route metadata: ${testCase.route}`);
    }

    if (baseline && route) {
      if (baseline.route !== testCase.route) {
        caseBlocking.push(`baseline route drift: expected ${testCase.route}, got ${baseline.route}`);
      }

      if (policy.blockOnModelAliasDrift && baseline.modelAlias !== testCase.modelAlias) {
        caseBlocking.push(`baseline model alias drift: expected ${testCase.modelAlias}, got ${baseline.modelAlias}`);
      }

      if (!route.modelAliases?.[testCase.modelAlias]) {
        caseBlocking.push(`route missing model alias: ${testCase.modelAlias}`);
      }

      for (const capability of testCase.requiredCapabilities ?? []) {
        if (!route.capabilities?.[capability]) {
          const message = `route ${route.name} missing capability: ${capability}`;
          if (policy.blockOnMissingRouteCapability) caseBlocking.push(message);
          else caseWarnings.push(message);
        }
      }

      if (testCase.requiresJson && !isValidJson(baseline.content)) {
        const message = `invalid JSON output for case: ${testCase.id}`;
        if (policy.blockOnInvalidJson) caseBlocking.push(message);
        else caseWarnings.push(message);
      }

      const contentLower = String(baseline.content ?? "").toLowerCase();
      for (const keyword of testCase.requiredKeywords ?? []) {
        if (!contentLower.includes(String(keyword).toLowerCase())) {
          const message = `missing required keyword "${keyword}" in case: ${testCase.id}`;
          if (policy.blockOnMissingKeyword) caseBlocking.push(message);
          else caseWarnings.push(message);
        }
      }

      for (const phrase of testCase.forbiddenPhrases ?? []) {
        if (contentLower.includes(String(phrase).toLowerCase())) {
          const message = `forbidden phrase "${phrase}" in case: ${testCase.id}`;
          if (policy.blockOnForbiddenPhrase) caseBlocking.push(message);
          else caseWarnings.push(message);
        }
      }

      if (Number.isFinite(baseline.latencyMs)) {
        if (baseline.latencyMs > policy.maxLatencyMs) {
          caseBlocking.push(`latency above max for ${testCase.id}: ${baseline.latencyMs}ms > ${policy.maxLatencyMs}ms`);
        } else if (baseline.latencyMs >= policy.warnLatencyMs) {
          caseWarnings.push(`${testCase.id} latency placeholder is close to threshold: ${baseline.latencyMs}ms`);
        }
      }
    }

    blocking.push(...caseBlocking);
    warnings.push(...caseWarnings);
    matrix.push({
      caseId: testCase.id,
      route: testCase.route,
      modelAlias: testCase.modelAlias,
      status: caseBlocking.length ? "FAIL" : "PASS",
      warnings: caseWarnings
    });
  }

  return {
    ok: blocking.length === 0,
    status: blocking.length === 0 ? "PASS" : "FAIL",
    summary: {
      cases: cases.length,
      passed: matrix.filter((row) => row.status === "PASS").length,
      failed: matrix.filter((row) => row.status === "FAIL").length,
      warnings: warnings.length
    },
    matrix,
    blocking,
    warnings,
    trackedCta: policy.trackedCta ?? null
  };
}

function isValidJson(value) {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

function renderText(report) {
  const lines = [];
  lines.push("# Prompt Regression CI Report");
  lines.push("");
  lines.push(`Status: ${report.status}`);
  lines.push(`Cases: ${report.summary.cases}, passed: ${report.summary.passed}, failed: ${report.summary.failed}`);
  lines.push("");
  lines.push("Case matrix");
  for (const row of report.matrix) {
    lines.push(`- ${row.caseId}: ${row.status} via ${row.route} (${row.modelAlias})`);
  }
  lines.push("");
  lines.push("Blocking checks");
  if (report.blocking.length) {
    for (const item of report.blocking) lines.push(`- ${item}`);
  } else {
    lines.push("- none");
  }
  lines.push("");
  lines.push("Warnings");
  if (report.warnings.length) {
    for (const item of report.warnings) lines.push(`- ${item}`);
  } else {
    lines.push("- none");
  }
  if (report.trackedCta) {
    lines.push("");
    lines.push("Tracked endpoint test CTA");
    lines.push(report.trackedCta);
  }
  return lines.join("\n");
}
