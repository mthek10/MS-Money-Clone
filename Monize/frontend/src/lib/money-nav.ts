import { isNavSectionActive } from '@/lib/nav-section';

/**
 * The Money window from the desktop app: a toolbar of centers (Accounts &
 * Bills, Investing, Planner, Taxes, Reports) and a task list whose title and
 * links follow the page. Home is a toolbar button, not a center. Routes are
 * the existing pages.
 */
export interface MoneyLink {
  href: string;
  /** Key under `navigation.money`, or a top-level `navigation` key when `ns` is `root`. */
  labelKey: string;
  ns?: 'money' | 'root';
}

export interface MoneyCenter {
  id: 'home' | 'accounts' | 'planner' | 'investing' | 'taxes' | 'reports';
  labelKey: string;
  href: string;
  /** Pages that belong to the center. The task pane groups them. */
  links: readonly MoneyLink[];
  tasks: readonly MoneyLink[];
}

/** The left-hand list: a title, then two groups. Headings default to Common and Other. */
export interface MoneyPane {
  titleKey: string;
  common: readonly MoneyLink[];
  other: readonly MoneyLink[];
  /** Key under `navigation.money` for the first group. Defaults to `common`. */
  commonHeadingKey?: string;
  /** Key under `navigation.money` for the second group. Defaults to `other`. */
  otherHeadingKey?: string;
}

const accountLinks: readonly MoneyLink[] = [
  { href: '/accounts', labelKey: 'accountList' },
  { href: '/transactions', labelKey: 'register' },
  { href: '/bills', labelKey: 'payBills' },
  { href: '/import', labelKey: 'importFile' },
];

export const MONEY_CENTERS: readonly MoneyCenter[] = [
  {
    id: 'home',
    labelKey: 'home',
    href: '/dashboard',
    links: [
      { href: '/dashboard', labelKey: 'home' },
      { href: '/accounts', labelKey: 'accountList' },
      { href: '/bills', labelKey: 'payBills' },
    ],
    tasks: [
      { href: '/dashboard', labelKey: 'home' },
      { href: '/accounts', labelKey: 'accountList' },
      { href: '/bills', labelKey: 'payBills' },
      { href: '/reports', labelKey: 'reportsGallery' },
    ],
  },
  {
    id: 'accounts',
    labelKey: 'accountsAndBills',
    href: '/accounts',
    links: accountLinks,
    tasks: [
      ...accountLinks,
      { href: '/categories', labelKey: 'categories', ns: 'root' },
      { href: '/payees', labelKey: 'payees', ns: 'root' },
    ],
  },
  {
    id: 'planner',
    labelKey: 'planner',
    href: '/budgets',
    links: [{ href: '/budgets', labelKey: 'budgets', ns: 'root' }],
    tasks: [{ href: '/budgets', labelKey: 'budgets', ns: 'root' }],
  },
  {
    id: 'investing',
    labelKey: 'investing',
    href: '/investments',
    links: [
      { href: '/investments', labelKey: 'portfolio' },
      { href: '/securities', labelKey: 'securities', ns: 'root' },
    ],
    tasks: [
      { href: '/investments', labelKey: 'portfolio' },
      { href: '/securities', labelKey: 'securities', ns: 'root' },
      { href: '/currencies', labelKey: 'currencies', ns: 'root' },
    ],
  },
  {
    id: 'taxes',
    labelKey: 'taxes',
    href: '/taxes',
    links: [{ href: '/taxes', labelKey: 'taxes' }],
    tasks: [{ href: '/taxes', labelKey: 'taxes' }],
  },
  {
    id: 'reports',
    labelKey: 'reports',
    href: '/reports',
    links: [{ href: '/reports', labelKey: 'reportsGallery' }],
    tasks: [{ href: '/reports', labelKey: 'reportsGallery' }],
  },
];

/** The toolbar order from the desktop window. Home is the button beside Back. */
const TOOLBAR_ORDER: readonly MoneyCenter['id'][] = [
  'accounts',
  'investing',
  'planner',
  'taxes',
  'reports',
];

export const MONEY_TOOLBAR_CENTERS: readonly MoneyCenter[] = TOOLBAR_ORDER.map(
  (id) => MONEY_CENTERS.find((center) => center.id === id)!,
);

/** Longest matching prefix wins, so `/accounts/<id>` stays in Accounts & Bills. */
const ROUTE_CENTERS: readonly { prefix: string; centerId: MoneyCenter['id'] }[] = [
  { prefix: '/transactions', centerId: 'accounts' },
  { prefix: '/bills', centerId: 'accounts' },
  { prefix: '/import', centerId: 'accounts' },
  { prefix: '/accounts', centerId: 'accounts' },
  { prefix: '/payees', centerId: 'accounts' },
  { prefix: '/categories', centerId: 'accounts' },
  { prefix: '/institutions', centerId: 'accounts' },
  { prefix: '/tags', centerId: 'accounts' },
  { prefix: '/budgets', centerId: 'planner' },
  { prefix: '/investments', centerId: 'investing' },
  { prefix: '/securities', centerId: 'investing' },
  { prefix: '/currencies', centerId: 'investing' },
  { prefix: '/taxes', centerId: 'taxes' },
  { prefix: '/reports', centerId: 'reports' },
  { prefix: '/dashboard', centerId: 'home' },
  { prefix: '/settings', centerId: 'home' },
];

const BILLS_PANE: MoneyPane = {
  titleKey: 'billsAndDeposits',
  common: [
    { href: '/reports', labelKey: 'forecastCashFlow' },
    { href: '/transactions', labelKey: 'seeIfPaid' },
    { href: '/bills?create=1', labelKey: 'setUpBills' },
  ],
  other: [
    { href: '/payees', labelKey: 'seePayee' },
    { href: '/accounts', labelKey: 'goTo' },
    { href: '/transactions', labelKey: 'viewCurrent' },
    { href: '/budgets', labelKey: 'createPlan' },
  ],
};

/** The account picker: the words beside "Pick an account to use". */
const ACCOUNT_PICKER_PANE: MoneyPane = {
  titleKey: 'accounts',
  commonHeadingKey: 'common',
  otherHeadingKey: 'change',
  common: [
    { href: '/accounts?create=1', labelKey: 'setUp' },
    { href: '/bills', labelKey: 'pay' },
    { href: '/reconcile', labelKey: 'balanceAccount' },
    { href: '/transactions', labelKey: 'findTransaction' },
  ],
  other: [{ href: '/accounts', labelKey: 'sortAccountList' }],
};

const ACCOUNTS_PANE: MoneyPane = {
  titleKey: 'accountList',
  common: [
    { href: '/accounts', labelKey: 'accountList' },
    { href: '/transactions', labelKey: 'register' },
    { href: '/bills', labelKey: 'payBills' },
  ],
  other: [
    { href: '/import', labelKey: 'importFile' },
    { href: '/categories', labelKey: 'categories', ns: 'root' },
    { href: '/payees', labelKey: 'payees', ns: 'root' },
  ],
};

/** Pages whose task list is not just the center split in half. */
const ROUTE_PANES: readonly { prefix: string; pane: MoneyPane }[] = [
  { prefix: '/bills', pane: BILLS_PANE },
  { prefix: '/transactions', pane: { ...ACCOUNTS_PANE, titleKey: 'register' } },
  { prefix: '/accounts', pane: ACCOUNTS_PANE },
  { prefix: '/import', pane: ACCOUNTS_PANE },
];

export function moneyCenterForPath(pathname: string): MoneyCenter {
  const hit = ROUTE_CENTERS.filter(
    (route) => isNavSectionActive(pathname, route.prefix),
  ).sort((a, b) => b.prefix.length - a.prefix.length)[0];
  return MONEY_CENTERS.find((center) => center.id === (hit?.centerId ?? 'home')) ?? MONEY_CENTERS[0];
}

export function moneyPaneForPath(pathname: string): MoneyPane {
  if (pathname === '/accounts') return ACCOUNT_PICKER_PANE;
  const hit = ROUTE_PANES.filter((route) => isNavSectionActive(pathname, route.prefix)).sort(
    (a, b) => b.prefix.length - a.prefix.length,
  )[0];
  if (hit) return hit.pane;
  const center = moneyCenterForPath(pathname);
  const mid = Math.ceil(center.tasks.length / 2);
  return {
    titleKey: center.labelKey,
    common: center.tasks.slice(0, mid),
    other: center.tasks.slice(mid),
  };
}

/** Message key in the `navigation` catalog. */
export function moneyLinkKey(link: MoneyLink): string {
  return link.ns === 'root' ? link.labelKey : `money.${link.labelKey}`;
}
