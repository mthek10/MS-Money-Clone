'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { addDays, isAfter } from 'date-fns';
import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/solid';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { scheduledConfirmConfig } from '@/components/scheduled-transactions/ScheduledTransactionListParts';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useNumberFormat } from '@/hooks/useNumberFormat';
import { moneyDecimalsForCurrency, sumMoney } from '@/lib/format';
import { occurrenceKind } from '@/lib/scheduled-kind';
import {
  occurrenceEffectiveAmount,
  occurrenceFollowsEstimate,
  nextOccurrenceDueDate,
} from '@/lib/scheduled-effective-amount';
import { parseLocalDate } from '@/lib/utils';
import type { Account } from '@/types/account';
import type { ScheduledTransaction } from '@/types/scheduled-transaction';

/**
 * The Pay bills worksheet from the desktop Money window. It renders the
 * occurrences the bills page already loaded. It does not price them again.
 */
export function MoneyPayBills({
  transactions,
  accounts,
  isLoading,
  today,
  onCreate,
  onEdit,
  onPost,
  onSkip,
}: {
  transactions: ScheduledTransaction[];
  accounts: Account[];
  isLoading: boolean;
  today: string;
  onCreate: () => void;
  onEdit: (transaction: ScheduledTransaction) => void;
  onPost: (transaction: ScheduledTransaction) => void;
  onSkip: (transaction: ScheduledTransaction) => void;
}) {
  const t = useTranslations('bills');
  const tSched = useTranslations('scheduledTransactions');
  const router = useRouter();
  const { formatDate } = useDateFormat();
  const { formatCurrency } = useNumberFormat();
  const [windowed, setWindowed] = useState(true);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [confirmSkip, setConfirmSkip] = useState(false);

  const rows = transactions
    .filter((row) => row.isActive && inView(nextOccurrenceDueDate(row), today, windowed))
    .slice()
    .sort((a, b) => nextOccurrenceDueDate(a).localeCompare(nextOccurrenceDueDate(b)));
  const selected = rows.find((row) => row.id === pickedId) ?? rows[0] ?? null;
  const selectedAmount = selected ? occurrenceEffectiveAmount(selected, selected.nextOverride) : null;
  const selectedKind = selected && selectedAmount ? occurrenceKind(selectedAmount, selected) : null;
  const account = selected ? accountFor(selected, accounts) : null;
  const balance = account && Number.isFinite(account.currentBalance) ? account.currentBalance : null;
  const sameCurrency =
    account !== null && selectedAmount?.currencyCode === account.currencyCode;
  const after =
    account && balance !== null && selectedAmount && selectedAmount.amount !== null && sameCurrency
      ? sumMoney([balance, selectedAmount.amount], moneyDecimalsForCurrency(account.currencyCode))
      : null;

  const skipCopy = scheduledConfirmConfig(
    'skip',
    selected,
    (key, values) => tSched(key as Parameters<typeof tSched>[0], values),
  );

  return (
    <div className="flex min-h-[calc(100dvh-5.25rem)] flex-col bg-white px-4 pb-3 pt-3 text-[13px] text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="relative overflow-hidden border-b border-blue-100 pb-2 dark:border-blue-900">
        <h1 className="text-2xl font-semibold text-blue-700 dark:text-blue-300">{t('payBills.title')}</h1>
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
      <p className="mt-2 max-w-4xl text-gray-800 dark:text-gray-200">{t('payBills.intro')}</p>
      <label className="mt-3 flex items-center gap-2">
        <span>{t('payBills.viewLabel')}</span>
        <select
          className="border border-gray-400 bg-white px-1 py-0.5 dark:border-gray-500 dark:bg-gray-800"
          value={windowed ? 'month' : 'next'}
          onChange={(event) => setWindowed(event.target.value === 'month')}
        >
          <option value="month">{t('payBills.viewWithinMonth')}</option>
          <option value="next">{t('payBills.viewNext')}</option>
        </select>
      </label>

      <div className="mt-2 min-h-0 flex-1 overflow-auto border border-gray-400 dark:border-gray-500">
        {isLoading ? (
          <LoadingSpinner text={t('page.loadingText')} />
        ) : rows.length === 0 ? (
          <p className="p-4 text-gray-600 dark:text-gray-300">{t('payBills.empty')}</p>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-100 text-left dark:bg-gray-800">
              <tr>
                <th className="w-8 px-1 py-1 font-semibold" />
                <th className="px-2 py-1 font-semibold">{t('payBills.date')}</th>
                <th className="px-2 py-1 font-semibold">{t('payBills.payee')}</th>
                <th className="px-2 py-1 font-semibold">{t('payBills.account')}</th>
                <th className="px-2 py-1 text-right font-semibold">{t('payBills.amount')}</th>
                <th className="px-2 py-1 font-semibold">{t('payBills.status')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const due = nextOccurrenceDueDate(row);
                const amount = occurrenceEffectiveAmount(row, row.nextOverride);
                const kind = occurrenceKind(amount, row);
                const isSelected = selected?.id === row.id;
                const overdue = due < today;
                const estimated = occurrenceFollowsEstimate(row, row.nextOverride);
                const outflow = amount.amount !== null && amount.amount < 0;
                return (
                  <tr
                    key={row.id}
                    aria-selected={isSelected}
                    onClick={() => setPickedId(row.id)}
                    onDoubleClick={() => onEdit(row)}
                    className={`cursor-pointer ${isSelected ? 'bg-yellow-100 dark:bg-yellow-900/40' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                  >
                    <td className="px-1 py-0.5">
                      {kind === 'deposit' ? (
                        <ArrowUpIcon className="h-3.5 w-3.5 text-green-700" aria-hidden="true" />
                      ) : (
                        <ArrowDownIcon className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-0.5">{formatDate(due)}</td>
                    <td className="px-2 py-0.5">{payeeLabel(row, kind, t('payBills.deposit'), t('payBills.withdrawal'))}</td>
                    <td className="px-2 py-0.5">{accountFor(row, accounts)?.name ?? t('payBills.unknownAccount')}</td>
                    <td className={`whitespace-nowrap px-2 py-0.5 text-right ${outflow ? 'text-red-700' : ''}`}>
                      {amount.amount === null ? t('payBills.unknownAmount') : formatParentheses(formatCurrency(Math.abs(amount.amount), amount.currencyCode), outflow)}
                      {estimated ? t('payBills.estimatedMark') : ''}
                    </td>
                    <td className={`px-2 py-0.5 ${overdue ? 'text-red-700' : ''}`}>
                      {overdue ? tSched('list.dueDateStatus.overdue') : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selected && account && balance !== null && (
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-3 border border-t-0 border-gray-400 bg-gray-100 px-2 py-1 dark:border-gray-500 dark:bg-gray-800">
          <span>{t('payBills.accountBalance', { name: account.name })}</span>
          <span>
            {t('payBills.today', { amount: formatCurrency(balance, account.currencyCode) })}
            {'  '}
            <strong>
              {after !== null
                ? t('payBills.after', { amount: formatCurrency(after, account.currencyCode) })
                : selectedAmount?.amount === null
                  ? t('payBills.afterUnknown')
                  : t('payBills.afterDifferentCurrency')}
            </strong>
          </span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={!selected} onClick={() => selected && onPost(selected)}>
          {selectedKind === 'deposit' ? t('payBills.recordDeposit') : t('payBills.enterPayment')}
        </Button>
        <Button variant="outline" size="sm" disabled={!selected} onClick={() => selected && onEdit(selected)}>
          {t('payBills.editDetails')}
        </Button>
        <Button variant="outline" size="sm" disabled={!selected} onClick={() => setConfirmSkip(true)}>
          {t('payBills.skip')}
        </Button>
        <Button variant="outline" size="sm" onClick={onCreate}>
          {t('payBills.newBill')}
        </Button>
      </div>
      <div className="mt-auto flex items-end justify-between pt-6">
        <div>
          <p className="mb-1 leading-tight text-gray-700 dark:text-gray-300">
            {t('payBills.todaysDate')}
            <br />
            {formatDate(today)}
          </p>
          <Button variant="outline" size="sm" onClick={() => router.push('/accounts')}>
            {t('payBills.done')}
          </Button>
        </div>
        <span className="text-gray-600 dark:text-gray-300">
          {t('payBills.estimatedMark')} {t('payBills.estimated')}
        </span>
      </div>

      <ConfirmDialog
        isOpen={confirmSkip && selected !== null}
        title={skipCopy.title}
        message={skipCopy.message}
        confirmLabel={skipCopy.confirmLabel}
        variant={skipCopy.variant}
        onCancel={() => setConfirmSkip(false)}
        onConfirm={() => {
          setConfirmSkip(false);
          if (selected) onSkip(selected);
        }}
      />
    </div>
  );
}

function inView(due: string, today: string, windowed: boolean): boolean {
  if (!windowed) return true;
  const date = parseLocalDate(due);
  const start = parseLocalDate(today);
  if (!date || !start) return false;
  return !isAfter(date, addDays(start, 31));
}

function accountFor(row: ScheduledTransaction, accounts: Account[]): Account | null {
  return accounts.find((account) => account.id === row.accountId) ?? row.account;
}

function payeeLabel(
  row: ScheduledTransaction,
  kind: ReturnType<typeof occurrenceKind>,
  deposit: string,
  withdrawal: string,
): string {
  const named = row.payee?.name || row.payeeName;
  if (named) return named;
  if (kind === 'deposit') return deposit;
  if (kind === 'bill') return withdrawal;
  return row.name;
}

function formatParentheses(formatted: string, negative: boolean): string {
  return negative ? `(${formatted})` : formatted;
}
