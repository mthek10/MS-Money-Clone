'use client';

import { useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { DateInput } from '@/components/ui/DateInput';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { Modal } from '@/components/ui/Modal';
import { SplitEditor, type SplitRow } from '@/components/transactions/SplitEditor';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useNumberFormat } from '@/hooks/useNumberFormat';
import { entryDecimalPlaces } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import { occurrenceKind } from '@/lib/scheduled-kind';
import { scheduledTransactionsApi } from '@/lib/scheduled-transactions';
import { transactionsApi } from '@/lib/transactions';
import { TRANSACTION_NOTE_MAX_LENGTH } from '@/lib/transaction-note';
import type { Account } from '@/types/account';
import type { CategoryHolder } from '@/lib/category-type';
import type { Category } from '@/types/category';
import type { ScheduledTransaction } from '@/types/scheduled-transaction';
import { TransactionStatus } from '@/types/transaction';

const fieldClass =
  'h-6 w-full border border-gray-500 bg-white px-1 text-[13px] text-gray-900 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100';

/**
 * The Record Payment window from the desktop Money register. It edits the
 * occurrence the post dialog already priced and posts through that dialog.
 * Picking another account moves the bill onto that account, then posts; a
 * failed post puts the bill back.
 */
export function MoneyRecordPayment({
  isOpen,
  scheduledTransaction,
  accounts,
  categories,
  amount,
  categoryId,
  description,
  referenceNumber,
  transactionDate,
  isSplit,
  splits,
  isLoading,
  onAmountChange,
  onCategoryId,
  onDescription,
  onReferenceNumber,
  onTransactionDate,
  onSplitChange,
  onSplitsChange,
  onCreateCategory,
  onRecord,
  onClose,
}: {
  isOpen: boolean;
  scheduledTransaction: ScheduledTransaction;
  accounts: Account[];
  categories: Category[];
  amount: number;
  categoryId: string;
  description: string;
  referenceNumber: string;
  transactionDate: string;
  isSplit: boolean;
  splits: SplitRow[];
  isLoading: boolean;
  onAmountChange: (amount: number) => void;
  onCategoryId: (categoryId: string) => void;
  onDescription: (description: string) => void;
  onReferenceNumber: (referenceNumber: string) => void;
  onTransactionDate: (date: string) => void;
  onSplitChange: (split: boolean) => void;
  onSplitsChange: (splits: SplitRow[]) => void;
  onCreateCategory?: (
    name: string,
    holder?: CategoryHolder,
  ) => Promise<Category | null | undefined>;
  onRecord: () => Promise<boolean>;
  onClose: () => void;
}) {
  const t = useTranslations('scheduledTransactions');
  const tc = useTranslations('common');
  const { formatDate } = useDateFormat();
  const { formatCurrency } = useNumberFormat();
  const kind = occurrenceKind(
    { amount, directionAmount: amount },
    scheduledTransaction,
  );
  const deposit = kind === 'deposit';
  const party =
    scheduledTransaction.payee?.name ||
    scheduledTransaction.payeeName ||
    scheduledTransaction.transferAccount?.name ||
    scheduledTransaction.name;
  const accountOptions = accountsFor(accounts, scheduledTransaction);
  const parents = categoryParents(categories, deposit, categoryId);
  const selected = categories.find((category) => category.id === categoryId) ?? null;
  const parentId = selected?.parentId ?? selected?.id ?? '';
  const childId = selected?.parentId ? selected.id : '';
  const children = parentId ? categoryChildren(categories, parentId) : [];

  const choiceKey = `${scheduledTransaction.id}:${scheduledTransaction.accountId}`;
  const [choiceFor, setChoiceFor] = useState(choiceKey);
  const [accountChoice, setAccountChoice] = useState(scheduledTransaction.accountId);
  if (choiceFor !== choiceKey) {
    setChoiceFor(choiceKey);
    setAccountChoice(scheduledTransaction.accountId);
  }

  const payeeId = scheduledTransaction.payeeId;
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [lastPayment, setLastPayment] = useState<{
    amount: number;
    currencyCode: string;
    date: string;
  } | null>(null);
  if (payeeId && loadedFor !== payeeId) {
    setLoadedFor(payeeId);
    setLastPayment(null);
    void transactionsApi
      .getAll({ payeeId, limit: 1 })
      .then((page) => {
        const row = page.data.find(
          (transaction) => transaction.status !== TransactionStatus.VOID && !transaction.isVoid,
        );
        setLastPayment(
          row
            ? {
                amount: row.amount,
                currencyCode: row.currencyCode,
                date: row.transactionDate.split('T')[0],
              }
            : null,
        );
      })
      .catch(() => setLastPayment(null));
  }

  const record = async () => {
    const original = scheduledTransaction.accountId;
    let moved = false;
    if (accountChoice !== original) {
      try {
        await scheduledTransactionsApi.update(scheduledTransaction.id, { accountId: accountChoice });
        moved = true;
      } catch (error) {
        toast.error(getErrorMessage(error, t('postDialog.toasts.postFailed')));
        return;
      }
    }
    const posted = await onRecord();
    if (!posted && moved) {
      try {
        await scheduledTransactionsApi.update(scheduledTransaction.id, { accountId: original });
      } catch (error) {
        toast.error(getErrorMessage(error, t('postDialog.toasts.postFailed')));
      }
    }
  };

  const windowTitle = deposit
    ? t('postDialog.money.windowDeposit', { name: party })
    : t('postDialog.money.windowPayment', { name: party });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={windowTitle}
      titleHidden
      className="overflow-hidden bg-gray-100 p-0 text-[13px] text-gray-900 dark:bg-gray-800 dark:text-gray-100"
    >
      <div className="flex items-center justify-between border-b border-gray-400 bg-gray-200 px-2 py-1 dark:border-gray-600 dark:bg-gray-700">
        <span className="font-semibold">{windowTitle}</span>
        <button
          type="button"
          aria-label={tc('close')}
          onClick={onClose}
          className="px-2 leading-none"
        >
          ×
        </button>
      </div>
      <div className="px-4 pb-3 pt-3">
        <h2 className="text-base font-bold">
          {deposit ? t('postDialog.money.headingDeposit') : t('postDialog.money.headingPayment')}
        </h2>
        <p className="mb-3">{t('postDialog.money.checkDetails')}</p>
        <div className="relative border border-gray-500 px-3 py-3 dark:border-gray-500">
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <div className="space-y-1.5">
              <Field label={t('postDialog.money.account')}>
                <select
                  aria-label={t('postDialog.money.account')}
                  className={fieldClass}
                  value={accountChoice}
                  onChange={(event) => setAccountChoice(event.target.value)}
                >
                  {accountOptions.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={deposit ? t('postDialog.money.from') : t('postDialog.money.payTo')}>
                <select
                  aria-label={deposit ? t('postDialog.money.from') : t('postDialog.money.payTo')}
                  className={fieldClass}
                  value={party}
                  onChange={() => undefined}
                >
                  <option value={party}>{party}</option>
                </select>
              </Field>
              {!isSplit && (
                <Field label={t('postDialog.money.category')}>
                  <div className="flex min-w-0 gap-1">
                    <select
                      aria-label={t('postDialog.money.category')}
                      className={fieldClass}
                      value={parentId}
                      onChange={(event) => {
                        const next = event.target.value;
                        const kids = categoryChildren(categories, next);
                        onCategoryId(kids[0]?.id ?? next);
                      }}
                    >
                      <option value="" />
                      {parents.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t('postDialog.categoryLabel')}
                      className={fieldClass}
                      value={childId}
                      disabled={children.length === 0}
                      onChange={(event) => onCategoryId(event.target.value || parentId)}
                    >
                      <option value="" />
                      {children.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="shrink-0 border border-gray-500 bg-gray-50 px-2 dark:bg-gray-700"
                      onClick={() => onSplitChange(true)}
                    >
                      {t('postDialog.money.split')}
                    </button>
                  </div>
                </Field>
              )}
              <Field label={t('postDialog.money.memo')}>
                <input
                  aria-label={t('postDialog.money.memo')}
                  className={fieldClass}
                  value={description}
                  maxLength={TRANSACTION_NOTE_MAX_LENGTH}
                  onChange={(event) => onDescription(event.target.value)}
                />
              </Field>
            </div>
            <div className="mt-1.5 space-y-1.5 sm:mt-0">
              <Field label={t('postDialog.money.number')}>
                <input
                  aria-label={t('postDialog.money.number')}
                  className={fieldClass}
                  value={referenceNumber}
                  onChange={(event) => onReferenceNumber(event.target.value)}
                />
              </Field>
              <Field label={t('postDialog.money.date')}>
                <DateInput
                  aria-label={t('postDialog.money.date')}
                  value={transactionDate}
                  onDateChange={onTransactionDate}
                  className="h-6 rounded-none py-0 text-[13px]"
                />
              </Field>
              <Field label={t('postDialog.money.amount')}>
                <CurrencyInput
                  aria-label={t('postDialog.money.amount')}
                  value={Math.abs(amount)}
                  decimalPlaces={entryDecimalPlaces(scheduledTransaction.currencyCode)}
                  allowNegative={false}
                  allowCalculator={false}
                  onChange={(value) => onAmountChange(signedAmount(amount, value, deposit))}
                  className="h-6 rounded-none py-0 text-[13px]"
                />
              </Field>
            </div>
          </div>
          <span className="pointer-events-none absolute bottom-2 right-4 text-2xl text-gray-300 dark:text-gray-600">
            {kind === 'transfer'
              ? t('postDialog.money.transfer')
              : deposit
                ? t('postDialog.money.deposit')
                : t('postDialog.money.withdrawal')}
          </span>
        </div>
        {isSplit && (
          <div className="mt-2">
            <SplitEditor
              splits={splits}
              onChange={onSplitsChange}
              categories={categories}
              accounts={accounts}
              sourceAccountId={accountChoice}
              parentAccountSubType={
                accounts.find((account) => account.id === accountChoice)?.accountSubType ?? null
              }
              transactionAmount={amount}
              onTransactionAmountChange={onAmountChange}
              currencyCode={scheduledTransaction.currencyCode}
              onCreateCategory={onCreateCategory}
              transactionDate={transactionDate}
              crossCurrencyTransfers
            />
            <button
              type="button"
              className="mt-2 border border-gray-500 bg-gray-50 px-2 dark:bg-gray-700"
              onClick={() => onSplitChange(false)}
            >
              {t('postDialog.money.split')}
            </button>
          </div>
        )}
        {lastPayment && (
          <p className="mt-2">
            {lastPayment.amount < 0
              ? t('postDialog.money.paidOn', {
                  amount: formatCurrency(Math.abs(lastPayment.amount), lastPayment.currencyCode),
                  name: party,
                  date: formatDate(lastPayment.date),
                })
              : t('postDialog.money.receivedOn', {
                  amount: formatCurrency(lastPayment.amount, lastPayment.currencyCode),
                  name: party,
                  date: formatDate(lastPayment.date),
                })}
          </p>
        )}
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void record()}
            className="min-w-32 border border-gray-600 bg-gray-50 px-3 py-0.5 disabled:opacity-50 dark:bg-gray-700"
          >
            {deposit ? t('postDialog.money.recordDeposit') : t('postDialog.money.recordPayment')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-20 border border-gray-600 bg-gray-50 px-3 py-0.5 dark:bg-gray-700"
          >
            {tc('cancel')}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-center gap-2">
      <span>{label}</span>
      {children}
    </div>
  );
}

function accountsFor(accounts: Account[], scheduled: ScheduledTransaction): Account[] {
  const sameCurrency = accounts.filter(
    (account) => !account.isClosed && account.currencyCode === scheduled.currencyCode,
  );
  const listed = sameCurrency.some((account) => account.id === scheduled.accountId)
    ? sameCurrency
    : scheduled.account
      ? [scheduled.account, ...sameCurrency]
      : sameCurrency;
  return listed.slice().sort((a, b) => a.name.localeCompare(b.name));
}

function categoryParents(categories: Category[], deposit: boolean, selectedId: string): Category[] {
  const wanted = deposit ? 'income' : null;
  const parents = categories.filter(
    (category) =>
      category.parentId === null &&
      (wanted === null ? category.categoryType !== 'income' : category.categoryType === wanted),
  );
  const selected = categories.find((category) => category.id === selectedId);
  const selectedParent = selected?.parentId ?? selected?.id;
  if (selectedParent && !parents.some((category) => category.id === selectedParent)) {
    const extra = categories.find((category) => category.id === selectedParent);
    if (extra) return [...parents, extra].sort(byName);
  }
  return parents.slice().sort(byName);
}

function categoryChildren(categories: Category[], parentId: string): Category[] {
  return categories.filter((category) => category.parentId === parentId).slice().sort(byName);
}

function byName(a: { name: string }, b: { name: string }): number {
  return a.name.localeCompare(b.name);
}

function signedAmount(current: number, next: number | undefined, deposit: boolean): number {
  const magnitude = Math.abs(next ?? 0);
  if (deposit) return magnitude;
  if (current > 0) return magnitude;
  return -magnitude;
}
