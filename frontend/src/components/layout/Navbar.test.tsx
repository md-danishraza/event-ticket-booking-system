import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('shows Sign In and Register when logged out and hides protected links', () => {
    renderWithProviders(<Navbar />);

    expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Register/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /My Bookings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Admin/i })).not.toBeInTheDocument();
  });

  it('shows My Bookings for USER and Admin link only for ADMIN', () => {
    const { unmount } = renderWithProviders(<Navbar />, {
      preloadedState: {
        auth: {
          token: 'token',
          user: { id: 'u1', email: 'user@example.com', role: 'USER' },
        },
      },
    });

    expect(screen.getByRole('link', { name: /My Bookings/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Admin/i })).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<Navbar />, {
      preloadedState: {
        auth: {
          token: 'token',
          user: { id: 'a1', email: 'admin@example.com', role: 'ADMIN' },
        },
      },
    });

    expect(screen.getByRole('link', { name: /My Bookings/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Admin/i })).toBeInTheDocument();
  });

  it('toggles dark class on documentElement when clicking theme toggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navbar />);

    const toggleButtons = screen.getAllByRole('button', { name: /Toggle theme/i });
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(toggleButtons[0]);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    await user.click(toggleButtons[0]);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
