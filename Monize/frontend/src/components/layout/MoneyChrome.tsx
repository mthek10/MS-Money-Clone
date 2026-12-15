'use client';

import { useState, type ReactNode, type RefObject } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon, HomeIcon } from '@heroicons/react/24/outline';
import { helpTarget } from '@/lib/docs-links';
import {
  moneyCenterForPath,
  moneyLinkKey,
  moneyPaneForPath,
  MONEY_TOOLBAR_CENTERS,
  type MoneyLink,
} from '@/lib/money-nav';
import { isNavSectionActive } from '@/lib/nav-section';
import { useHelpStore } from '@/store/helpStore';

/**
 * The Money desktop frame. A menu row, then Back, Forward and Home beside the
 * centers, and a dark task list for the page. The pages they open are the
 * existing ones, including Import for a `.mny` file. Help opens the guide
 * bundled with the app.
 */
export function MoneyAppHeader({
  headerRef,
  headerOffset,
  menuOpen,
  onLogout,
}: {
  headerRef: RefObject<HTMLElement | null>;
  headerOffset: number;
  menuOpen: boolean;
  onLogout: () => void;
}) {
  const t = useTranslations('navigation');
  const router = useRouter();
  const pathname = usePathname();
  const center = moneyCenterForPath(pathname);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const go = (href: string) => {
    setOpenMenu(null);
    router.push(href);
  };

  const toggle = (id: string) => setOpenMenu((current) => (current === id ? null : id));

  return (
    <header
      ref={headerRef}
      style={{ transform: `translateY(-${headerOffset}px)` }}
      className={`ui-app-header sticky top-0 z-40 border-b border-gray-300 bg-gray-100 text-[13px] text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 ${
        menuOpen ? 'transition-transform duration-200 ease-out motion-reduce:transition-none' : ''
      }`}
    >
      <div className="flex h-7 items-center gap-0.5 border-b border-gray-300 px-1 dark:border-gray-600">
        <MenuButton label={t('money.file')} open={openMenu === 'file'} onToggle={() => toggle('file')}>
          <MenuItem label={t('money.importFile')} onClick={() => go('/import')} />
          <MenuItem label={t('settings')} onClick={() => go('/settings')} />
          <MenuItem label={t('logout')} onClick={() => { setOpenMenu(null); onLogout(); }} />
        </MenuButton>
        <MenuButton label={t('money.edit')} open={openMenu === 'edit'} onToggle={() => toggle('edit')}>
          <MenuItem label={t('categories')} onClick={() => go('/categories')} />
          <MenuItem label={t('payees')} onClick={() => go('/payees')} />
        </MenuButton>
        <MenuButton label={t('money.go')} open={openMenu === 'go'} onToggle={() => toggle('go')}>
          <MenuItem label={t('money.home')} onClick={() => go('/dashboard')} />
          {MONEY_TOOLBAR_CENTERS.map((item) => (
            <MenuItem key={item.id} label={t(`money.${item.labelKey}`)} onClick={() => go(item.href)} />
          ))}
        </MenuButton>
        <MenuButton
          label={t('money.favorites')}
          open={openMenu === 'favorites'}
          onToggle={() => toggle('favorites')}
        >
          <MenuItem label={t('money.accountList')} onClick={() => go('/accounts')} />
          <MenuItem label={t('money.payBills')} onClick={() => go('/bills')} />
          <MenuItem label={t('money.portfolio')} onClick={() => go('/investments')} />
          <MenuItem label={t('money.reportsGallery')} onClick={() => go('/reports')} />
        </MenuButton>
        <MenuButton label={t('money.tools')} open={openMenu === 'tools'} onToggle={() => toggle('tools')}>
          <MenuItem label={t('settings')} onClick={() => go('/settings')} />
        </MenuButton>
        <button
          type="button"
          className="px-2 py-0.5 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-gray-700"
          onClick={() => {
            setOpenMenu(null);
            useHelpStore.getState().openAt(helpTarget('dashboard'));
          }}
        >
          {t('money.help')}
        </button>
      </div>
      <div className="flex h-14 items-stretch bg-gray-50 dark:bg-gray-900">
        <ToolbarButton label={t('money.back')} onClick={() => window.history.back()}>
          <ArrowLeftIcon className="h-5 w-5 text-blue-700 dark:text-blue-300" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label={t('money.forward')} onClick={() => window.history.forward()}>
          <ArrowRightIcon className="h-5 w-5 text-gray-500" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label={t('money.home')} onClick={() => go('/dashboard')}>
          <HomeIcon className="h-5 w-5 text-blue-700 dark:text-blue-300" aria-hidden="true" />
        </ToolbarButton>
        <nav aria-label={t('mainMenu')} className="flex items-center gap-1 px-2">
          {MONEY_TOOLBAR_CENTERS.map((item) => {
            const active = item.id === center.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => go(item.href)}
                className={`px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  active
                    ? 'bg-gray-800 font-semibold text-white'
                    : 'text-gray-800 hover:bg-gray-200 dark:text-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {t(`money.${item.labelKey}`)}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function MoneyTaskPane() {
  const t = useTranslations('navigation');
  const router = useRouter();
  const pathname = usePathname();
  const pane = moneyPaneForPath(pathname);
  const label = (link: MoneyLink) => t(moneyLinkKey(link) as Parameters<typeof t>[0]);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className="sticky top-[5.25rem] hidden h-[calc(100dvh-5.25rem)] w-44 shrink-0 flex-col overflow-y-auto bg-blue-950 text-gray-100 md:flex">
      <h2 className="px-2 pb-2 pt-3 text-sm font-semibold">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((open) => !open)}
          className="flex w-full items-center gap-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          <ChevronDownIcon className={`h-3.5 w-3.5 ${collapsed ? '-rotate-90' : ''}`} aria-hidden="true" />
          {t(`money.${pane.titleKey}`)}
        </button>
      </h2>
      {!collapsed && (
        <>
          <TaskGroup
            heading={t(`money.${pane.commonHeadingKey ?? 'common'}`)}
            links={pane.common}
            pathname={pathname}
            label={label}
            onOpen={(href) => router.push(href)}
          />
          {pane.other.length > 0 && (
            <TaskGroup
              heading={t(`money.${pane.otherHeadingKey ?? 'other'}`)}
              links={pane.other}
              pathname={pathname}
              label={label}
              onOpen={(href) => router.push(href)}
            />
          )}
        </>
      )}
    </aside>
  );
}

function TaskGroup({
  heading,
  links,
  pathname,
  label,
  onOpen,
}: {
  heading: string;
  links: readonly MoneyLink[];
  pathname: string;
  label: (link: MoneyLink) => string;
  onOpen: (href: string) => void;
}) {
  return (
    <div className="pb-3">
      <p className="px-3 pb-1 text-[11px] text-blue-200">{heading}</p>
      <ul>
        {links.map((link) => {
          const active = isNavSectionActive(pathname, link.href);
          return (
            <li key={link.href}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onOpen(link.href)}
                className={`block w-full px-3 py-0.5 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${
                  active ? 'bg-blue-800 font-semibold' : 'hover:bg-blue-900'
                }`}
              >
                {label(link)}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-16 flex-col items-center justify-center gap-0.5 text-[11px] hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-gray-700"
    >
      {children}
      {label}
    </button>
  );
}

function MenuButton({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={onToggle}
        className="px-2 py-0.5 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-gray-700"
      >
        {label}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 z-50 mt-0.5 min-w-44 border border-gray-300 bg-white py-1 shadow-card dark:border-gray-600 dark:bg-gray-800"
        >
          {children}
        </div>
      )}
    </div>
  );
}

function MenuItem({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="block w-full px-3 py-1 text-left text-[13px] hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-blue-900"
    >
      {label}
    </button>
  );
}
