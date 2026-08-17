import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, delay, of, throwError } from 'rxjs';

import { Transaction } from '../models/transaction.model';

const STORAGE_KEY = 'expense-tracker:transactions';

/** Seed data shown the very first time someone opens the app in a fresh browser */
const SEED_DATA: Transaction[] = [
  { id: 1, type: 'income', category: 'Salary', amount: 50000, date: '2026-08-01', description: 'Monthly salary' },
  { id: 2, type: 'expense', category: 'Food', amount: 5000, date: '2026-08-15', description: 'Groceries and dining' },
  { id: 3, type: 'expense', category: 'Travel', amount: 4000, date: '2026-08-16', description: 'Cab and fuel' },
  { id: 4, type: 'expense', category: 'Shopping', amount: 6000, date: '2026-08-17', description: 'Clothes' },
  { id: 5, type: 'expense', category: 'Bills', amount: 3500, date: '2026-08-10', description: 'Electricity and internet' },
  { id: 6, type: 'expense', category: 'Food', amount: 500, date: '2026-08-15', description: 'Lunch' },
  { id: 7, type: 'expense', category: 'Travel', amount: 1200, date: '2026-08-16', description: 'Auto fare' },
  { id: 8, type: 'expense', category: 'Shopping', amount: 2000, date: '2026-08-17', description: 'Shoes' },
];

/**
 * Fully client-side "REST-like" service.
 * No backend needed — data is persisted in the browser's localStorage,
 * so it survives refreshes but is local to that browser/device.
 * Every method still returns an Observable (with a small artificial delay)
 * so the rest of the app (components, error handling, loading states)
 * behaves exactly as it would against a real HTTP API.
 */
@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  readonly transactions$: Observable<Transaction[]> = this.transactionsSubject.asObservable();

  private readonly simulatedLatencyMs = 150;

  // ---- Storage helpers ----

  private readAll(): Transaction[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.writeAll(SEED_DATA);
        return SEED_DATA;
      }
      return JSON.parse(raw) as Transaction[];
    } catch {
      return [];
    }
  }

  private writeAll(transactions: Transaction[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }

  private nextId(transactions: Transaction[]): number {
    return transactions.reduce((max, t) => Math.max(max, t.id ?? 0), 0) + 1;
  }

  // ---- Public "REST-like" API ----

  loadTransactions(): Observable<Transaction[]> {
    const transactions = this.readAll();
    this.transactionsSubject.next(transactions);
    return of(transactions).pipe(delay(this.simulatedLatencyMs));
  }

  getTransaction(id: number): Observable<Transaction> {
    const transactions = this.readAll();
    const found = transactions.find((t) => t.id === id);
    if (!found) {
      return throwError(() => new Error('Transaction not found')).pipe(delay(this.simulatedLatencyMs));
    }
    return of(found).pipe(delay(this.simulatedLatencyMs));
  }

  addTransaction(transaction: Transaction): Observable<Transaction> {
    const transactions = this.readAll();
    const created: Transaction = { ...transaction, id: this.nextId(transactions) };
    const updated = [...transactions, created];
    this.writeAll(updated);
    this.transactionsSubject.next(updated);
    return of(created).pipe(delay(this.simulatedLatencyMs));
  }

  updateTransaction(id: number, transaction: Transaction): Observable<Transaction> {
    const transactions = this.readAll();
    const exists = transactions.some((t) => t.id === id);
    if (!exists) {
      return throwError(() => new Error('Transaction not found')).pipe(delay(this.simulatedLatencyMs));
    }
    const updatedTransaction: Transaction = { ...transaction, id };
    const updated = transactions.map((t) => (t.id === id ? updatedTransaction : t));
    this.writeAll(updated);
    this.transactionsSubject.next(updated);
    return of(updatedTransaction).pipe(delay(this.simulatedLatencyMs));
  }

  deleteTransaction(id: number): Observable<void> {
    const transactions = this.readAll();
    const updated = transactions.filter((t) => t.id !== id);
    this.writeAll(updated);
    this.transactionsSubject.next(updated);
    return of(undefined).pipe(delay(this.simulatedLatencyMs));
  }

  // ---- Derived helpers (used by dashboard) ----

  static totalIncome(transactions: Transaction[]): number {
    return transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  static totalExpenses(transactions: Transaction[]): number {
    return transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  static balance(transactions: Transaction[]): number {
    return this.totalIncome(transactions) - this.totalExpenses(transactions);
  }

  static byCategory(transactions: Transaction[]): { category: string; amount: number }[] {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
      });
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }

  static monthlySpending(transactions: Transaction[]): { month: string; amount: number }[] {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const month = t.date.slice(0, 7); // YYYY-MM
        map.set(month, (map.get(month) ?? 0) + t.amount);
      });
    return Array.from(map.entries())
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}
