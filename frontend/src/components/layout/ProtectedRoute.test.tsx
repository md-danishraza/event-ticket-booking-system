import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { ProtectedRoute } from './ProtectedRoute';

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/my-bookings" element={<div>My Bookings</div>} />
        </Route>
      </Routes>,
      { route: '/my-bookings' },
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects non-admin users away from admin routes to /', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<div>Home Screen</div>} />
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route path="/admin" element={<div>Admin Panel</div>} />
        </Route>
      </Routes>,
      {
        route: '/admin',
        preloadedState: {
          auth: {
            token: 'token',
            user: { id: 'user-1', role: 'USER', email: 'user@example.com' },
          },
        },
      },
    );

    expect(screen.getByText('Home Screen')).toBeInTheDocument();
  });

  it('renders protected content for authorized ADMIN user', () => {
    renderWithProviders(
      <Routes>
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route path="/admin" element={<div>Admin Panel</div>} />
        </Route>
      </Routes>,
      {
        route: '/admin',
        preloadedState: {
          auth: {
            token: 'token',
            user: { id: 'admin-1', role: 'ADMIN', email: 'admin@example.com' },
          },
        },
      },
    );

    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
  });
});
