import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { MoneyRecordPayment } from './MoneyRecordPayment';
import type { Account } from '@/types/account';
import type { Category } from '@/types/category';
import type { ScheduledTransaction } from '@/types/scheduled-transaction';

vi.mock('@/lib/transactions', () => ({
  transactionsApi: {
    getAll: vi.fn().mockResolvedValue({ data: [], pagination: { page: 1, limit: 1, total: 0, totalPages: 0 } }),
  },
}));

vi.mock('@/lib/scheduled-transactions', () => ({
  scheduledTransactionsApi: {
    update: vi.fn().mockResolvedValue({}),
  },
}));

const checking = {
  id: 'acct-checking',
  name: 'Cash BOA Primary Checking',
  currencyCode: 'USD',
  isClosed: false,
} as Account;

const savings = {
  id: 'acct-savings',
  name: 'Cash Savings',
  currencyCode: 'USD',
  isClosed: false,
} as Account;

const parent = {
  id: 'cat-parent',
  name: 'Credit Card Expens',
  parentId: null,
  categoryType: 'expense',
} as Category;

const child = {
  id: 'cat-child',
  name: 'First USA Romy',
  parentId: 'cat-parent',
  categoryType: 'expense',
} as Category;

const bill = {
  id: 'bill-1',
  accountId: 'acct-checking',
  account: checking,
  name: 'CREDIT CARD CHASE RT 17th CLOSE',
  payeeName: 'CREDIT CARD CHASE RT 17th CLOSE',
  payeeId: null,
  categoryId: 'cat-child',
  amount: -2168.32,
  currencyCode: 'USD',
  description: 'DEC 17TH STATEMENT DATE',
  referenceNumber: '6227',
  nextDueDate: '2026-12-25',
  isTransfer: false,
  isSplit: false,
} as ScheduledTransaction;

function renderDialog(onRecord = vi.fn().mockResolvedValue(true)) {
  render(
    <MoneyRecordPayment
      isOpen
      scheduledTransaction={bill}
      accounts={[checking, savings]}
      categories={[parent, child]}
      amount={-2168.32}
      categoryId="cat-child"
      description="DEC 17TH STATEMENT DATE"
      referenceNumber="6227"
      transactionDate="2026-12-25"
      isSplit={false}
      splits={[]}
      isLoading={false}
      onAmountChange={vi.fn()}
      onCategoryId={vi.fn()}
      onDescription={vi.fn()}
      onReferenceNumber={vi.fn()}
      onTransactionDate={vi.fn()}
      onSplitChange={vi.fn()}
      onSplitsChange={vi.fn()}
      onRecord={onRecord}
      onClose={vi.fn()}
    />,
  );
  return onRecord;
}

describe('Money record payment', () => {
  it('shows the register form and records the payment', async () => {
    const user = userEvent.setup();
    const onRecord = renderDialog();

    expect(
      screen.getByRole('dialog', { name: 'Record Payment to CREDIT CARD CHASE RT 17th CLOSE' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Record this payment in your Account Register')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Account:' })).toHaveValue('acct-checking');
    expect(screen.getByRole('combobox', { name: 'Category:' })).toHaveValue('cat-parent');
    expect(screen.getByDisplayValue('First USA Romy')).toBeInTheDocument();
    expect(screen.getByDisplayValue('DEC 17TH STATEMENT DATE')).toBeInTheDocument();
    expect(screen.getByText('Withdrawal')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Record Payment' }));
    expect(onRecord).toHaveBeenCalled();
  });
});
