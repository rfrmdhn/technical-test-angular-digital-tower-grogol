import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  Employee,
  EMPLOYEE_GROUPS,
  EmployeeStatus,
  SortColumn,
} from '../../../core/models/employee.model';
import { IdrCurrencyPipe } from '../../../core/pipes/idr-currency.pipe';
import { EmployeeStateService } from '../../../core/services/employee-state.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-employee-list',
  imports: [RouterLink, IdrCurrencyPipe],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.scss',
})
export class EmployeeListComponent {
  protected readonly employeeState = inject(EmployeeStateService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly groups = EMPLOYEE_GROUPS;
  protected readonly pageSizeOptions = [10, 25, 50, 100] as const;

  protected readonly rangeStart = computed(() => {
    const total = this.employeeState.totalRecords();
    if (total === 0) return 0;
    return (this.employeeState.safePage() - 1) * this.employeeState.listState().pageSize + 1;
  });

  protected readonly rangeEnd = computed(() => {
    const total = this.employeeState.totalRecords();
    if (total === 0) return 0;
    return Math.min(
      this.employeeState.safePage() * this.employeeState.listState().pageSize,
      total
    );
  });

  protected readonly visiblePages = computed(() => {
    const current = this.employeeState.safePage();
    const total = this.employeeState.totalPages();
    const pages: number[] = [];
    const maxButtons = 5;

    let start = Math.max(1, current - Math.floor(maxButtons / 2));
    const end = Math.min(total, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);

    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    return pages;
  });

  onNameQueryChange(value: string): void {
    this.employeeState.updateFilters({ nameQuery: value });
  }

  onEmailQueryChange(value: string): void {
    this.employeeState.updateFilters({ emailQuery: value });
  }

  onGroupChange(value: string): void {
    this.employeeState.updateFilters({ group: value });
  }

  resetSearch(): void {
    this.employeeState.resetFilters();
  }

  sortBy(column: SortColumn): void {
    this.employeeState.toggleSort(column);
  }

  getSortIndicator(column: SortColumn): string {
    const state = this.employeeState.listState();
    if (state.sortColumn !== column) {
      return '↕';
    }
    return state.sortDirection === 'asc' ? '↑' : '↓';
  }

  isSortedBy(column: SortColumn): boolean {
    return this.employeeState.listState().sortColumn === column;
  }

  onPageSizeChange(value: string): void {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      this.employeeState.setPageSize(parsed);
    }
  }

  goToPage(page: number): void {
    this.employeeState.setPage(page);
  }

  viewEmployee(employee: Employee): void {
    this.router.navigate(['/employees', employee.id]);
  }

  onEditDummy(employee: Employee, event: Event): void {
    event.stopPropagation();
    this.notificationService.warning(
      'Edit Action Triggered',
      `Dummy edit triggered for ${employee.firstName} ${employee.lastName} (@${employee.username}).`
    );
  }

  onDeleteDummy(employee: Employee, event: Event): void {
    event.stopPropagation();
    this.notificationService.danger(
      'Delete Action Triggered',
      `Dummy delete triggered for ${employee.firstName} ${employee.lastName} (@${employee.username}).`
    );
  }

  statusClass(status: EmployeeStatus): string {
    return `status-badge status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  }
}
