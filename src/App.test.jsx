import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

// Helper function to add an expense
const addExpense = async (amount, category, description) => {
  fireEvent.change(screen.getByPlaceholderText(/Amount/i), { target: { value: amount } });
  fireEvent.change(screen.getByDisplayValue('Food'), { target: { value: category } });
  fireEvent.change(screen.getByPlaceholderText(/Description/i), { target: { value: description } });
  fireEvent.click(screen.getByText(/Add Expense/i));
};

describe('💰 Expense Tracker App', () => {

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test('renders main components', () => {
    render(<App />);
    expect(screen.getByText(/Expense Tracker/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Amount/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Description/i)).toBeInTheDocument();
  });

  test('adds a new expense', async () => {
    render(<App />);
    await addExpense(500, 'Food', 'Lunch');
    expect(await screen.findByText('Lunch')).toBeInTheDocument();
    expect(screen.getByText(/₹500/i)).toBeInTheDocument();
  });

  test('edits an existing expense', async () => {
    render(<App />);
    await addExpense(200, 'Transport', 'Bus Fare');

    // Click edit button
    const editButton = await screen.findByRole('button', { name: /Edit/i });
    fireEvent.click(editButton);

    // Change amount and update
    fireEvent.change(screen.getByPlaceholderText(/Amount/i), { target: { value: 300 } });
    fireEvent.click(screen.getByText(/Update Expense/i));

    expect(await screen.findByText(/₹300/i)).toBeInTheDocument();
  });

  test('deletes an expense', async () => {
    render(<App />);
    await addExpense(400, 'Shopping', 'T-Shirt');

    const deleteButton = await screen.findByRole('button', { name: /Delete/i });
    window.confirm = jest.fn(() => true); // mock confirmation dialog
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.queryByText('T-Shirt')).not.toBeInTheDocument();
    });
  });

  test('filters expenses by category', async () => {
    render(<App />);
    await addExpense(200, 'Food', 'Pizza');
    await addExpense(100, 'Transport', 'Bus');

    fireEvent.change(screen.getByDisplayValue('All'), { target: { value: 'Food' } });
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.queryByText('Bus')).not.toBeInTheDocument();
  });

  test('searches expenses by description', async () => {
    render(<App />);
    await addExpense(600, 'Entertainment', 'Movie');
    await addExpense(700, 'Shopping', 'Shoes');

    fireEvent.change(screen.getByPlaceholderText(/Search/i), { target: { value: 'Mov' } });
    expect(screen.getByText('Movie')).toBeInTheDocument();
    expect(screen.queryByText('Shoes')).not.toBeInTheDocument();
  });

  test('updates the total budget', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(/Set budget/i);
    fireEvent.change(input, { target: { value: 100000 } });
    expect(input.value).toBe('100000');
  });

  test('toggles dark mode', () => {
    render(<App />);
    const toggleButton = screen.getByRole('button', { name: /Dark/i });
    fireEvent.click(toggleButton);
    expect(document.body.style.backgroundColor).toBe('rgb(26, 26, 46)');
  });

  test('exports CSV file', async () => {
    render(<App />);
    await addExpense(1000, 'Bills', 'Electricity');

    const exportButton = await screen.findByText(/Export CSV/i);
    expect(exportButton).toBeInTheDocument();
  });
});
