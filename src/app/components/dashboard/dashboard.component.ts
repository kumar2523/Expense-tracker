import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TransactionService } from '../../services/transaction.service';
import { Transaction } from '../../models/transaction.model';
import { InrCurrencyPipe } from '../../pipes/inr-currency.pipe';
import { ShortDatePipe } from '../../pipes/short-date.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, InrCurrencyPipe, ShortDatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = true;
  error = '';

  totalIncome = 0;
  totalExpenses = 0;
  balance = 0;
  categoryBreakdown: { category: string; amount: number }[] = [];
  recentTransactions: Transaction[] = [];
  monthlySpending: { month: string; amount: number }[] = [];

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.fetchData();
  }

  private fetchData(): void {
    this.loading = true;
    this.transactionService.loadTransactions().subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.computeSummary(transactions);
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load transactions. Is the API server running?';
        this.loading = false;
      },
    });
  }

  private computeSummary(transactions: Transaction[]): void {
    this.totalIncome = TransactionService.totalIncome(transactions);
    this.totalExpenses = TransactionService.totalExpenses(transactions);
    this.balance = TransactionService.balance(transactions);
    this.categoryBreakdown = TransactionService.byCategory(transactions);
    this.monthlySpending = TransactionService.monthlySpending(transactions);

    this.recentTransactions = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }

  get maxCategoryAmount(): number {
    return Math.max(1, ...this.categoryBreakdown.map((c) => c.amount));
  }
}
