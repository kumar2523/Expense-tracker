import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { TransactionFormComponent } from './components/transaction-form/transaction-form.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard | Finance Tracker' },
  { path: 'transactions', component: TransactionListComponent, title: 'Transactions | Finance Tracker' },
  { path: 'transactions/new', component: TransactionFormComponent, title: 'Add Transaction' },
  { path: 'transactions/edit/:id', component: TransactionFormComponent, title: 'Edit Transaction' },
  { path: '**', redirectTo: '' },
];
