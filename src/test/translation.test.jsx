import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import LanguageToggle from '../components/ui/LanguageToggle';

describe('Mission #20 - Traduction FR / EN (D-31)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("permet de basculer entre le français et l'anglais via userEvent", async () => {
    const user = userEvent.setup();
    render(
      <>
        <LanguageToggle />
        <App />
      </>,
    );

    const toggleBtn = screen.getByRole('button', {
      name: /changer la langue|switch language/i,
    });
    expect(toggleBtn).toBeInTheDocument();

    await user.click(toggleBtn);

    expect(screen.getByText(/settings/i)).toBeInTheDocument();
    expect(localStorage.getItem('codewash_lang')).toBe('en');
  });
});
