import assert from 'node:assert/strict';
import test from 'node:test';
import { n8nBudget, supabaseBudget } from '../src/lib/hosting-budget.ts';

test('Supabase applies the Pro credit and uncached egress allowance once for the organization', () => {
  const inputs = { projects: 1, server: 24, backup: 0, hours: 0, hourly: 30, egress: 250 };
  const one = supabaseBudget(inputs);
  assert.equal(one.pro, 25);
  assert.equal(one.self, 24);
  assert.equal(one.breakEvenMinutes, 2);
  const two = supabaseBudget({ ...inputs, projects: 2, backup: 5, egress: 350, hours: 1.5 });
  assert.equal(two.pro, 44);
  assert.equal(two.self, 103);
  assert.equal(two.breakEvenMinutes, null);
  assert.equal(supabaseBudget({ ...inputs, hourly: 0 }).breakEvenMinutes, null);
});

test('n8n prices the three examples without charging for queue workers or extrapolating a base plan', () => {
  const inputs = { server: 24, backup: 0, hours: 0, hourly: 30, usdPerEuro: 1.08, runs: 2500, projects: 0, sso: false };
  const solo = n8nBudget(inputs);
  assert.equal(solo.self, 24);
  assert.equal(solo.cloud, 21.6);
  assert.equal(n8nBudget({ ...inputs, projects: 1 }).cloud, 21.6);
  assert.equal(n8nBudget({ ...inputs, runs: 2501 }).cloud, 54);
  const team = n8nBudget({ ...inputs, projects: 3, runs: 10000 });
  assert.equal(team.self, 744.36);
  assert.equal(team.cloud, 54);
  const queue = n8nBudget({ ...inputs, runs: 50000, server: 48, backup: 5, hours: 2 });
  assert.equal(queue.self, 113);
  assert.equal(queue.cloud, null);
  assert.equal(n8nBudget({ ...inputs, sso: true, runs: 40000 }).self, 744.36);
  assert.equal(n8nBudget({ ...inputs, sso: true }).cloud, null);
  assert.equal(n8nBudget({ ...inputs, projects: 3, runs: 40001 }).self, null);
  assert.equal(n8nBudget({ ...inputs, projects: 1, runs: 10001 }).cloud, null);
});
