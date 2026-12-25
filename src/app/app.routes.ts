import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './shared/components/app-shell/app-shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'employees',
        loadComponent: () =>
          import('./features/employees/employee-list/employee-list').then(
            (m) => m.EmployeeListComponent
          ),
      },
      {
        path: 'employees/add',
        loadComponent: () =>
          import('./features/employees/employee-add/employee-add').then(
            (m) => m.EmployeeAddComponent
          ),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./features/employees/employee-detail/employee-detail').then(
            (m) => m.EmployeeDetailComponent
          ),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'employees',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'employees',
  },
];
