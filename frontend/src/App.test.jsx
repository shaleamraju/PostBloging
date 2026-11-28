import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('opens on sign in and lets a reader switch to registration', async () => {
  window.history.pushState({}, '', '/auth');
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'Create account' }));
  expect(screen.getByRole('heading', { name: 'Start writing.' })).toBeInTheDocument();
  expect(screen.getByLabelText('Your name')).toBeRequired();
});

test('a signed-in reader sees the story page', async () => {
  localStorage.setItem('token', 'existing-session');
  localStorage.setItem('userId', 'user-1');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Ideas worth sharing.' })).toBeInTheDocument();
});
