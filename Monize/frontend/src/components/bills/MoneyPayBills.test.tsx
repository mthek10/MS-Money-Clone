import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { MoneyPayBills } from './MoneyPayBills';
import type { Account } from '@/types/account';
import type { ScheduledTransaction } from '@/types/scheduled-transaction';

const account = {
  id: 'acct-1',
  name: 'Cash Citizens Checking',
  currencyCode: 'USD',
  currentBalance: 23652.71,
} as Account;

const bill = {
  id: 'bill-1',
  isActive: true,
  name: 'Mobile Plan',
  accountId: 'acct-1',
  payeeName: 'Mobile Plan',
  amount: -259.11,
  currencyCode: 'USD',
  effectiveAmount: -259.11,
  effectiveCurrencyCode: 'USD',
  nextDueDate: '2026-12-11',
  isTransfer: false,
} as ScheduledTransaction;

describe('Money Pay bills', () => {
  it('lists the bill and records the selected row', async () => {
    const user = userEvent.setup();
    const onPost = vi.fn();
    render(
      <MoneyPayBills
        transactions={[bill]}
        accounts={[account]}
        isLoading={false}
        today="2026-12-13"
        onCreate={vi.fn()}
        onEdit={vi.fn()}
        onPost={onPost}
        onSkip={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Pay bills' })).toBeInTheDocument();
    expect(screen.getByText('Mobile Plan')).toBeInTheDocument();
    expect(screen.getByText('Overdue')).toBeInTheDocument();
    expect(screen.getAllByText('Cash Citizens Checking').length).toBeGreaterThan(0);

    expect(screen.getByText(/Today.s Date/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Record Payment...' }));
    expect(onPost).toHaveBeenCalledWith(bill);
  });
});
