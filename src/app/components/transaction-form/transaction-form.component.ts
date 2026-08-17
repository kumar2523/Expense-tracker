import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TransactionService } from '../../services/transaction.service';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
} from '../../models/transaction.model';
import { notFutureDateValidator, positiveAmountValidator } from '../../validators/transaction.validators';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.css',
})
export class TransactionFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  transactionId: number | null = null;

  submitting = false;
  loadError = '';
  submitError = '';

  readonly expenseCategories = EXPENSE_CATEGORIES;
  readonly incomeCategories = INCOME_CATEGORIES;

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      type: ['expense' as TransactionType, Validators.required],
      category: ['', Validators.required],
      amount: [null, [Validators.required, positiveAmountValidator()]],
      date: [this.todayIso(), [Validators.required, notFutureDateValidator()]],
      description: ['', Validators.maxLength(200)],
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.transactionId = Number(idParam);
      this.loadTransaction(this.transactionId);
    }
  }

  get categoryOptions(): readonly string[] {
    return this.form.value.type === 'income' ? this.incomeCategories : this.expenseCategories;
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private loadTransaction(id: number): void {
    this.transactionService.getTransaction(id).subscribe({
      next: (t) => {
        this.form.patchValue({
          type: t.type,
          category: t.category,
          amount: t.amount,
          date: t.date,
          description: t.description ?? '',
        });
      },
      error: () => {
        this.loadError = 'Could not load this transaction.';
      },
    });
  }

  onTypeChange(): void {
    // Reset category when switching type since option lists differ
    this.form.patchValue({ category: '' });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = '';

    const payload: Transaction = {
      type: this.form.value.type,
      category: this.form.value.category,
      amount: Number(this.form.value.amount),
      date: this.form.value.date,
      description: this.form.value.description || undefined,
    };

    const request$ = this.isEditMode && this.transactionId
      ? this.transactionService.updateTransaction(this.transactionId, payload)
      : this.transactionService.addTransaction(payload);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/transactions']);
      },
      error: () => {
        this.submitting = false;
        this.submitError = 'Failed to save transaction. Please try again.';
      },
    });
  }
}
