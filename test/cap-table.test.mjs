import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRound, snapshot } from '../lib/cap-table.ts';

// Expected values are worked out by hand, not copied from the code.
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} should be ${b}`);
const start = (pool) => [
  { id: '1', name: 'Founders', type: 'founder', shares: 10_000_000 },
  ...(pool ? [{ id: '2', name: 'Pool', type: 'pool', shares: pool }] : []),
];
const round = (id, pre, raise, target) => ({
  id, name: id, investorName: `${id} investor`, preMoneyValuation: pre, newInvestment: raise, optionPoolTarget: target,
});
const owned = (holders, type) =>
  snapshot(holders).holders.filter((h) => h.type === type).reduce((a, h) => a + h.ownership, 0);

test('the example the page opens with: $2m at $8m pre buys 20%, the pool is 10%, founders keep 70%', () => {
  const t = applyRound(start(1_000_000), round('Seed', 8_000_000, 2_000_000, 0.1));
  near(owned(t, 'investor'), 0.2);
  near(owned(t, 'pool'), 0.1);
  near(owned(t, 'founder'), 0.7);
});

test('a pool that is already big enough is not topped up', () => {
  const t = applyRound(start(5_000_000), round('Seed', 8_000_000, 2_000_000, 0.1));
  assert.equal(t.length, 3);
  near(owned(t, 'investor'), 0.2);
  near(owned(t, 'pool'), (5 / 15) * 0.8);
});

test('two rounds: the second dilutes the first investor by the new money and the top-up', () => {
  const seed = applyRound(start(0), round('Seed', 8_000_000, 2_000_000, 0));
  const t = applyRound(seed, round('A', 20_000_000, 5_000_000, 0.1));
  const by = Object.fromEntries(snapshot(t).holders.map((h) => [h.name, h.ownership]));
  near(by['A investor'], 0.2);
  near(by['Seed investor'], 0.2 * 0.7);
  near(by.Founders, 0.8 * 0.7);
});

test('terms that leave nothing for existing holders are refused', () => {
  assert.throws(() => applyRound(start(0), round('Seed', 1_000_000, 9_000_000, 0.1)));
});
