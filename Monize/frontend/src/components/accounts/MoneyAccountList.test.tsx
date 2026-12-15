import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import { MoneyAccountList } from './MoneyAccountList';
import type { Account } from '@/types/account';

const checking = {
  id: 'acct-checking',
  name: 'Cash Citizens Checking',
  isFavourite: true,
  favouriteSortOrder: 0,
  isClosed: false,
  accountType: 'CHEQUING',
  currencyCode: 'USD',
} as Account;

const card = {
  id: 'acct-card',
  name: 'Citibank Credit Card',
  isFavourite: false,
  favouriteSortOrder: 0,
  isClosed: false,
  accountType: 'CREDIT_CARD',
  currencyCode: 'USD',
} as Account;

describe('Money account picker', () => {
  it('lists favorites and other accounts, and opens the one you pick', async () => {
    const user = userEvent.setup();
    render(
      <MoneyAccountList
        accounts={[card, checking]}
        isLoading={false}
        balanceOf={(account) => (account.id === checking.id ? 3218.62 : 0)}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Pick an account to use' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Favorite Accounts' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Other Accounts' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cash Citizens Checking/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Citibank Credit Card/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Cash Citizens Checking/ }));
    expect(useRouter().push).toHaveBeenCalledWith('/transactions?accountId=acct-checking');
  });
});
