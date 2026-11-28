#!/usr/bin/env node
/**
 * Validate the evidence-scoped Azazeleous repository catalog and UI registry.
 * Built-in Node.js only; read-only; no network access.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readJson = relative => JSON.parse(
  readFileSync(new URL(relative, import.meta.url), 'utf8')
);
const catalog = readJson('../ecosystem/REPOSITORY_CATALOG.json');
const projectRegistry = readJson('../ecosystem/PROJECT_REGISTRY.json');
const allowedStates = new Set([
  'master',
  'adapter-candidate',
  'security-review-required',
  'archive-only',
  'excluded-from-mesh'
]);

assert.equal(catalog.schema_version, '1.0.0', 'unsupported catalog schema');
assert.equal(catalog.owner, 'Azazeleous', 'unexpected catalog owner');
assert.equal(catalog.master_repository, 'Azazeleous/-z-m', 'master repository mismatch');
assert.ok(Array.isArray(catalog.repositories), 'repositories must be an array');
assert.ok(catalog.repositories.length >= 1, 'catalog must not be empty');
assert.ok(Array.isArray(projectRegistry.projects), 'project registry must contain projects');

const ids = new Set();
const names = new Set();
const registeredUrls = new Set(projectRegistry.projects.map(project => project.repository));

for (const entry of catalog.repositories) {
  assert.equal(typeof entry.id, 'string');
  assert.match(entry.id, /^[a-z0-9][a-z0-9-]{1,63}$/, `invalid id: ${entry.id}`);
  assert.ok(!ids.has(entry.id), `duplicate repository id: ${entry.id}`);
  ids.add(entry.id);

  assert.match(entry.repository, /^Azazeleous\/[A-Za-z0-9._-]+$/);
  assert.equal(entry.url, `https://github.com/${entry.repository}`);
  assert.ok(!names.has(entry.repository), `duplicate repository: ${entry.repository}`);
  names.add(entry.repository);

  assert.ok(allowedStates.has(entry.integration_state), `invalid integration state for ${entry.id}`);
  assert.ok(Array.isArray(entry.evidence), `evidence must be an array for ${entry.id}`);
  assert.ok(entry.evidence.length > 0, `evidence is required for ${entry.id}`);
  assert.equal(typeof entry.role, 'string');
  assert.ok(entry.role.length > 12, `role description too short for ${entry.id}`);
  assert.equal(typeof entry.notes, 'string');

  if (entry.integration_state !== 'excluded-from-mesh') {
    assert.ok(
      registeredUrls.has(entry.url),
      `project registry is missing catalog repository: ${entry.repository}`
    );
  }
}

assert.ok(ids.has('nexus-master'), 'master catalog entry missing');
assert.ok(ids.has('cryptic-core'), 'CRYPTIC catalog entry missing');
assert.ok(ids.has('defi-workbench'), 'Defi- review entry missing');
assert.ok(ids.has('living-system-graphing'), 'Graphing review entry missing');
assert.equal(
  catalog.repositories.find(x => x.id === 'defi-workbench').integration_state,
  'security-review-required',
  'Defi- must remain gated until security review is closed'
);
assert.equal(
  catalog.repositories.find(x => x.id === 'golden-atlas-archive').integration_state,
  'archive-only',
  'Golden Atlas artifacts must remain inert until individually admitted'
);

console.log(
  `ECOSYSTEM_CATALOG_OK repositories=${catalog.repositories.length} ui_projects=${projectRegistry.projects.length} schema=${catalog.schema_version}`
);
