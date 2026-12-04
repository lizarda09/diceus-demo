import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { accountResolver } from './core/resolvers/account.resolver';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    canActivate: [roleGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'accounts/:id',
    canActivate: [roleGuard],
    resolve: { account: accountResolver },
    loadComponent: () =>
      import('./features/account/account.component').then((m) => m.AccountComponent),
  },
  { path: '**', redirectTo: 'dashboard' },
];
