import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import { createTestJwt, renderWithProviders } from '@/test/utils';
import { LoginPage } from './LoginPage';

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates email and password inline before submitting', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(api, 'request');

    renderWithProviders(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      /valid email address/i,
    );
    expect(requestSpy).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Email/i), 'user@example.com');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter your password/i);
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it('stores pulsetix_token and redirects on successful login', async () => {
    const user = userEvent.setup();
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const fakeToken = createTestJwt({
      sub: 'user-1',
      role: 'USER',
      exp: futureExp,
    });

    vi.spyOn(api, 'request').mockResolvedValue({
      data: { accessToken: fakeToken },
    } as AxiosResponse);

    const { store } = renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Events Dashboard</div>} />
      </Routes>,
      { route: '/login' },
    );

    await user.type(screen.getByLabelText(/Email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByText('Events Dashboard')).toBeInTheDocument();
    });
    expect(window.localStorage.getItem('pulsetix_token')).toBe(fakeToken);
    expect(store.getState().auth.user).toEqual({
      id: 'user-1',
      role: 'USER',
      email: 'user@example.com',
    });
  });

  it('surfaces inline error message on 401 unauthorized login failure', async () => {
    const user = userEvent.setup();
    const axios401 = new AxiosError(
      'Request failed with status code 401',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { message: 'Invalid credentials' },
      },
    );

    vi.spyOn(api, 'request').mockRejectedValue(axios401);

    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/Email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'WrongPass123!');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Invalid credentials',
      );
    });
  });
});
