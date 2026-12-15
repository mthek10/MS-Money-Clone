'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/solid';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useNumberFormat } from '@/hooks/useNumberFormat';
import { useViewDefault } from '@/hooks/useViewDefault';
import { opensAccountDashboard } from '@/lib/account-detail-views';
import { BUILT_IN_VIEW_DEFAULTS } from '@/lib/view-defaults';
import type { Account } from '@/types/account';

/**
 * The Money account picker: Favorite Accounts, then Other Accounts, each row
 * a name and the balance the accounts page already worked out.
 */
export function MoneyAccountList({
  accounts,
  isLoading,
  balanceOf,
}: {
  accounts: Account[];
  isLoading: boolean;
  /** The account's own balance, or null when it is not known. */
  balanceOf: (account: Account) => number | null;
}) {
  const t = useTranslations('accounts');
  const router = useRouter();
  const { formatCurrency } = useNumberFormat();
  const accountOpenTarget =
    useViewDefault('accountOpenTarget') ?? BUILT_IN_VIEW_DEFAULTS.accountOpenTarget;
  const [open, setOpen] = useState({ favorites: true, other: true });

  const openAccounts = accounts.filter((account) => !account.isClosed);
  const favorites = openAccounts
    .filter((account) => account.isFavourite)
    .slice()
    .sort(byFavouriteThenName);
  const others = openAccounts
    .filter((account) => !account.isFavourite)
    .slice()
    .sort(byName);

  const openAccount = (account: Account) => {
    if (
      account.accountSubType === 'INVESTMENT_BROKERAGE' ||
      opensAccountDashboard(account.accountType, accountOpenTarget)
    ) {
      router.push(`/accounts/${account.id}`);
      return;
    }
    router.push(`/transactions?accountId=${account.id}`);
  };

  return (
    <div className="min-h-[calc(100dvh-5.25rem)] bg-white px-6 pb-8 pt-4 text-[13px] text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="relative mb-4 overflow-hidden border-b border-blue-100 pb-3 dark:border-blue-900">
        <h1 className="text-2xl font-semibold text-blue-700 dark:text-blue-300">{t('picker.title')}</h1>
        <svg
          aria-hidden="true"
          viewBox="0 0 220 80"
          className="pointer-events-none absolute right-0 top-0 h-16 w-56 text-blue-200 dark:text-blue-900"
        >
          <path d="M20 80c40-50 80-50 120-20" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M40 80c36-44 76-44 116-16" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M60 80c32-38 70-38 108-12" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M80 80c28-32 64-32 100-8" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M100 80c24-26 56-26 90-4" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      {isLoading ? (
        <LoadingSpinner text={t('page.loadingAccounts')} />
      ) : openAccounts.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-300">{t('picker.empty')}</p>
      ) : (
        <div className="max-w-3xl">
          <Group
            title={t('picker.favorites')}
            expanded={open.favorites}
            onToggle={() => setOpen((state) => ({ ...state, favorites: !state.favorites }))}
            accounts={favorites}
            balanceOf={balanceOf}
            formatCurrency={formatCurrency}
            unknown={t('picker.unknownBalance')}
            unknownTitle={t('picker.unknownBalanceTitle')}
            onOpen={openAccount}
          />
          <Group
            title={t('picker.other')}
            expanded={open.other}
            onToggle={() => setOpen((state) => ({ ...state, other: !state.other }))}
            accounts={others}
            balanceOf={balanceOf}
            formatCurrency={formatCurrency}
            unknown={t('picker.unknownBalance')}
            unknownTitle={t('picker.unknownBalanceTitle')}
            onOpen={openAccount}
          />
        </div>
      )}
    </div>
  );
}

function Group({
  title,
  expanded,
  onToggle,
  accounts,
  balanceOf,
  formatCurrency,
  unknown,
  unknownTitle,
  onOpen,
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  accounts: Account[];
  balanceOf: (account: Account) => number | null;
  formatCurrency: (value: number, currencyCode?: string) => string;
  unknown: string;
  unknownTitle: string;
  onOpen: (account: Account) => void;
}) {
  return (
    <section className="mb-3">
      <h2 className="flex items-center gap-2 border-b border-gray-300 py-1 font-semibold">
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={title}
          onClick={onToggle}
          className="inline-flex h-4 w-4 items-center justify-center border border-gray-500 bg-white text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-400 dark:bg-gray-800 dark:text-gray-100"
        >
          {expanded ? <MinusIcon className="h-3 w-3" aria-hidden="true" /> : <PlusIcon className="h-3 w-3" aria-hidden="true" />}
        </button>
        {title}
      </h2>
      {expanded &&
        accounts.map((account) => {
          const balance = balanceOf(account);
          return (
            <button
              key={account.id}
              type="button"
              onClick={() => onOpen(account)}
              className="flex w-full items-baseline justify-between gap-6 border-b border-gray-200 px-6 py-0.5 text-left hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <span className="truncate">{account.name}</span>
              <span
                className="shrink-0 tabular-nums"
                title={balance === null ? unknownTitle : undefined}
              >
                {balance === null ? unknown : formatCurrency(balance, account.currencyCode)}
              </span>
            </button>
          );
        })}
    </section>
  );
}

function byName(a: Account, b: Account): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

function byFavouriteThenName(a: Account, b: Account): number {
  return a.favouriteSortOrder - b.favouriteSortOrder || byName(a, b);
}
