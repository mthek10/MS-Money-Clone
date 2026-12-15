import { useRef } from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import { MoneyAppHeader, MoneyTaskPane } from './MoneyChrome';

function Header() {
  const headerRef = useRef<HTMLElement>(null);
  return (
    <MoneyAppHeader
      headerRef={headerRef}
      headerOffset={0}
      menuOpen={false}
      onLogout={vi.fn()}
    />
  );
}

describe('Money 2001 chrome', () => {
  beforeEach(() => {
    vi.mocked(useRouter().push).mockClear();
  });

  it('shows the toolbar centers and opens Accounts & Bills', async () => {
    const user = userEvent.setup();
    render(<Header />);

    const menu = screen.getByRole('navigation', { name: 'Main menu' });
    expect(within(menu).getByRole('button', { name: 'Accounts & Bills' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Investing' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Planner' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Taxes' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Reports' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();

    await user.click(within(menu).getByRole('button', { name: 'Accounts & Bills' }));
    expect(useRouter().push).toHaveBeenCalledWith('/accounts');
  });

  it('lists the tasks for the home center', () => {
    render(<MoneyTaskPane />);
    expect(screen.getByRole('button', { name: 'Account List' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reports Gallery' })).toBeInTheDocument();
  });
});
