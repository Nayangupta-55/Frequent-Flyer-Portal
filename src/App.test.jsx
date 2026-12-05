import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { sanitize, tierOf, validate } from './utils.js';

beforeEach(() => localStorage.clear());

describe('utils', () => {
  it('sanitizes XSS payloads', () => {
    expect(sanitize('<script>alert(1)</script>Bob')).toBe('alert(1)Bob');
    expect(sanitize('<img src=x onerror=alert(1)>')).toBe('');
  });
  it('assigns tiers by points', () => {
    expect(tierOf(100)).toBe('Blue');
    expect(tierOf(25000)).toBe('Gold');
    expect(tierOf(60000)).toBe('Platinum');
  });
  it('flags missing or malformed fields', () => {
    expect(Object.keys(validate({ name: '', email: 'bad', points: '-5' }))).toEqual(['name', 'email', 'points']);
    expect(validate({ name: 'Ann Lee', email: 'ann@x.com', points: '10' })).toEqual({});
  });
});

describe('portal', () => {
  it('shows a loading indicator, then members', async () => {
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
    expect(await screen.findByText('Aarav Mehta')).toBeInTheDocument();
  });

  it('shows "No data found" for an empty search', async () => {
    render(<App />);
    await screen.findByText('Aarav Mehta');
    await userEvent.type(screen.getByLabelText(/search/i), 'zzzz');
    expect(screen.getByText(/no data found/i)).toBeInTheDocument();
  });

  it('blocks invalid submissions and marks fields invalid', async () => {
    render(<App />);
    await screen.findByText('Aarav Mehta');
    await userEvent.click(screen.getByRole('button', { name: /add member/i }));
    expect(screen.getByLabelText(/full name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByRole('alert').length).toBe(3);
  });

  it('adds a member, sanitizes input and logs analytics', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(<App />);
    await screen.findByText('Aarav Mehta');
    await userEvent.type(screen.getByLabelText(/full name/i), '<b>Neha Rao</b>');
    await userEvent.type(screen.getByLabelText(/email/i), 'neha@example.com');
    await userEvent.type(screen.getByLabelText(/points/i), '12000');
    await userEvent.click(screen.getByRole('button', { name: /add member/i }));
    expect(await screen.findByText('Neha Rao')).toBeInTheDocument();
    expect(log).toHaveBeenCalledWith(expect.stringContaining('[Analytics] User interacted with End-to-End Frequent Flyer Portal'));
  });
});
