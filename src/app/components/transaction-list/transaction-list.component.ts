import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { TransactionService } from '../../services/transaction.service';
import { Transaction } from '../../models/transaction.model';
import { InrCurrencyPipe } from '../../pipes/inr-currency.pipe';
import { ShortDatePipe } from '../../pipes/short-date.pipe';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, InrCurrencyPipe, ShortDatePipe],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.css',
})
export class TransactionListComponent implements OnInit {
  allTransactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  categories: string[] = [];

  loading = true;
  error = '';
  deletingId: number | null = null;

  // filter state
  searchTerm = '';
  selectedCategory = '';
  selectedType: '' | 'income' | 'expense' = '';
  dateFrom = '';
  dateTo = '';

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.transactionService.loadTransactions().subscribe({
      next: (transactions) => {
        this.allTransactions = transactions;
        this.categories = Array.from(new Set(transactions.map((t) => t.category))).sort();
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load transactions. Is the API server running?';
        this.loading = false;
      },
    });

    // Keep list in sync if another component (e.g. form) mutates shared state
    this.transactionService.transactions$.subscribe((transactions) => {
      this.allTransactions = transactions;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredTransactions = this.allTransactions
      .filter((t) => {
        const matchesSearch =
          !term ||
          t.category.toLowerCase().includes(term) ||
          (t.description ?? '').toLowerCase().includes(term);

        const matchesCategory = !this.selectedCategory || t.category === this.selectedCategory;
        const matchesType = !this.selectedType || t.type === this.selectedType;

        const matchesFrom = !this.dateFrom || t.date >= this.dateFrom;
        const matchesTo = !this.dateTo || t.date <= this.dateTo;

        return matchesSearch && matchesCategory && matchesType && matchesFrom && matchesTo;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedType = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.applyFilters();
  }

  confirmDelete(transaction: Transaction): void {
    if (!transaction.id) return;
    const ok = window.confirm(
      `Delete "${transaction.category}" transaction of ₹${transaction.amount}?`
    );
    if (!ok) return;

    this.deletingId = transaction.id;
    this.transactionService.deleteTransaction(transaction.id).subscribe({
      next: () => {
        this.deletingId = null;
      },
      error: () => {
        this.error = 'Failed to delete transaction.';
        this.deletingId = null;
      },
    });
  }
}
