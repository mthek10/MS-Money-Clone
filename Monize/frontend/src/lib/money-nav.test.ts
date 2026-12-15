import { describe, expect, it } from 'vitest';
import { moneyCenterForPath } from './money-nav';

describe('moneyCenterForPath', () => {
  it('keeps an account detail under Accounts & Bills', () => {
    expect(moneyCenterForPath('/accounts/11111111-1111-1111-1111-111111111111').id).toBe(
      'accounts',
    );
  });

  it.each([
    ['/dashboard', 'home'],
    ['/transactions', 'accounts'],
    ['/bills', 'accounts'],
    ['/import', 'accounts'],
    ['/budgets', 'planner'],
    ['/investments', 'investing'],
    ['/securities/abc', 'investing'],
    ['/reports', 'reports'],
    ['/taxes', 'taxes'],
    ['/settings', 'home'],
    ['/somewhere-else', 'home'],
  ] as const)('%s opens the %s center', (path, center) => {
    expect(moneyCenterForPath(path).id).toBe(center);
  });
});
