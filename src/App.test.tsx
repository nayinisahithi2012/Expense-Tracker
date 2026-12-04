import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './services/mockApi';

describe('Syntecxhub Expense Tracker', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it('initializes at ₹0 zero-state without forbidden labels and hydrates cleanly', async () => {
    render(<App />);

    // Wait for mock API hydration
    await waitFor(() => {
      expect(screen.getByText('Net Available Balance')).toBeInTheDocument();
    });

    expect(screen.getByText('Ledger is at ₹0')).toBeInTheDocument();
    expect(screen.getAllByText('₹0').length).toBeGreaterThanOrEqual(5);

    const bodyText = document.body.textContent ?? '';
    expect(bodyText).not.toMatch(/Week\s*1/i);
    expect(bodyText).not.toMatch(/Project\s*1/i);
    expect(bodyText).not.toMatch(/Saved\s*locally/i);
  });

  it('supports inline editing of KPI cards, 1-tap presets, manual transactions, duplicate/edit/delete, and Reset All to ₹0', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Opening Balance')).toBeInTheDocument();
    });

    // 1. Inline-edit Opening Balance to ₹20,000
    const openingCard = screen.getByRole('button', {
      name: /Opening Balance, click to inline edit amount/i,
    });
    fireEvent.click(openingCard);
    const openingInput = screen.getByLabelText('Edit Opening Balance');
    fireEvent.change(openingInput, { target: { value: '20000' } });
    fireEvent.click(screen.getByLabelText('Save inline amount'));

    await waitFor(
      () => {
        expect(screen.getAllByText('₹20,000').length).toBeGreaterThanOrEqual(2);
      },
      { timeout: 2000 }
    );

    // 2. Tap 1-Tap INR Preset: Chai & Snacks ₹120
    const chaiPresetBtn = screen.getByRole('button', { name: /Chai & Snacks/i });
    fireEvent.click(chaiPresetBtn);

    await waitFor(
      () => {
        expect(screen.getByText('-₹120')).toBeInTheDocument();
        expect(screen.getByText('₹19,880')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // 3. Add a manual Income transaction of ₹15,000 (verifies en-IN grouping)
    fireEvent.click(screen.getByRole('button', { name: 'Income Inflow' }));
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Design Sprint' },
    });
    fireEvent.change(screen.getByLabelText('Amount (₹)'), {
      target: { value: '15000' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Transaction/i }));

    await waitFor(
      () => {
        expect(screen.getByText('Design Sprint')).toBeInTheDocument();
        expect(screen.getByText('+₹15,000')).toBeInTheDocument();
        expect(screen.getByText('₹34,880')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // 4. Duplicate & delete a transaction
    fireEvent.click(screen.getByLabelText('Duplicate Chai & Snacks'));
    expect(screen.getByText('Chai & Snacks (Copy)')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Delete Chai & Snacks (Copy)'));
    await waitFor(() => {
      expect(screen.queryByText('Chai & Snacks (Copy)')).not.toBeInTheDocument();
    });

    // 5. Verify localStorage persistence
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(savedRaw).toBeTruthy();
    expect(savedRaw).toContain('Design Sprint');

    // 6. Reset All to ₹0
    const resetButtons = screen.getAllByRole('button', { name: /Reset All to ₹0/i });
    fireEvent.click(resetButtons[0]);

    await waitFor(
      () => {
        expect(screen.getByText('Ledger is at ₹0')).toBeInTheDocument();
        expect(screen.queryByText('Design Sprint')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('focuses description input on "/" keyboard shortcut and allows managing custom categories & presets', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByLabelText('Description')).toBeInTheDocument();
    });

    // Global "/" shortcut focuses description field
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).toBe(screen.getByLabelText('Description'));

    // Navigate to Categories & Budget view
    fireEvent.click(screen.getByRole('button', { name: /Categories & Budget/i }));
    await waitFor(() => {
      expect(screen.getByText('Custom Categories')).toBeInTheDocument();
    });

    // Add a custom category
    fireEvent.change(screen.getByPlaceholderText('Category name...'), {
      target: { value: 'Subscriptions' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Category/i }));
    expect(screen.getAllByText('Subscriptions').length).toBeGreaterThanOrEqual(1);

    // Add a custom 1-tap preset
    fireEvent.change(screen.getByPlaceholderText(/Preset label/i), {
      target: { value: 'Filter Coffee' },
    });
    fireEvent.change(screen.getByPlaceholderText('Amount'), {
      target: { value: '80' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Preset/i }));
    expect(screen.getByText('Filter Coffee')).toBeInTheDocument();
  });
});
