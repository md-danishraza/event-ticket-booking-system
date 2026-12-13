import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import { renderWithProviders } from '@/test/utils';
import { RegisterPage } from './RegisterPage';

describe('RegisterPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates password length and confirmation match before submitting', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(api, 'request');

    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/^Email$/i), 'user@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'short');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'short');
    await user.click(screen.getByRole('button', { name: /Register/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8/i);
    expect(requestSpy).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/^Password$/i));
    await user.type(screen.getByLabelText(/^Password$/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /Register/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/do not match/i);
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it('redirects to /login after successful registration', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'request').mockResolvedValue({
      data: { id: 'u1', email: 'new@example.com', role: 'USER' },
    } as AxiosResponse);

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>,
      { route: '/register' },
    );

    await user.type(screen.getByLabelText(/^Email$/i), 'new@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'Password123!');
    await user.type(
      screen.getByLabelText(/Confirm Password/i),
      'Password123!',
    );
    await user.click(screen.getByRole('button', { name: /Register/i }));

    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
  });

  it('displays duplicate email 409 error inline', async () => {
    const user = userEvent.setup();
    const axios409 = new AxiosError(
      'Request failed with status code 409',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { message: 'Email is already registered' },
      },
    );

    vi.spyOn(api, 'request').mockRejectedValue(axios409);

    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/^Email$/i), 'dup@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'Password123!');
    await user.type(
      screen.getByLabelText(/Confirm Password/i),
      'Password123!',
    );
    await user.click(screen.getByRole('button', { name: /Register/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Email is already registered',
      );
    });
  });
});
