import { Injectable, computed, signal } from '@angular/core';
import { generateDummyEmployees } from '../data/dummy-employees';
import {
  Employee,
  EmployeeListState,
  EmployeeSearchFilters,
  NewEmployeePayload,
  SortColumn,
} from '../models/employee.model';

const INITIAL_LIST_STATE: EmployeeListState = {
  filters: {
    nameQuery: '',
    emailQuery: '',
    group: '',
  },
  sortColumn: 'firstName',
  sortDirection: 'asc',
  page: 1,
  pageSize: 10,
};

@Injectable({ providedIn: 'root' })
export class EmployeeStateService {
  private readonly _employees = signal<Employee[]>(generateDummyEmployees());
  private readonly _listState = signal<EmployeeListState>(structuredClone(INITIAL_LIST_STATE));
  private nextSequence = this._employees().length + 1;

  readonly employees = this._employees.asReadonly();
  readonly listState = this._listState.asReadonly();

  readonly filteredEmployees = computed(() => {
    const employees = this._employees();
    const { nameQuery, emailQuery, group } = this._listState().filters;

    const normalizedName = nameQuery.trim().toLowerCase();
    const normalizedEmail = emailQuery.trim().toLowerCase();
    const normalizedGroup = group.trim().toLowerCase();

    return employees.filter((emp) => {
      // Strict AND logic across all active search parameters
      const matchesName =
        normalizedName.length === 0 ||
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(normalizedName) ||
        emp.username.toLowerCase().includes(normalizedName);

      const matchesEmail =
        normalizedEmail.length === 0 || emp.email.toLowerCase().includes(normalizedEmail);

      const matchesGroup =
        normalizedGroup.length === 0 || emp.group.toLowerCase() === normalizedGroup;

      return matchesName && matchesEmail && matchesGroup;
    });
  });

  readonly sortedEmployees = computed(() => {
    const { sortColumn, sortDirection } = this._listState();
    const multiplier = sortDirection === 'asc' ? 1 : -1;

    return [...this.filteredEmployees()].sort((a, b) => {
      const comparison = this.compareByColumn(a, b, sortColumn);
      if (comparison !== 0) {
        return comparison * multiplier;
      }
      return a.id.localeCompare(b.id) * multiplier;
    });
  });

  readonly totalRecords = computed(() => this.sortedEmployees().length);

  readonly totalPages = computed(() => {
    const total = this.totalRecords();
    const pageSize = this._listState().pageSize;
    return Math.max(1, Math.ceil(total / pageSize));
  });

  readonly safePage = computed(() => {
    const current = this._listState().page;
    const maxPage = this.totalPages();
    return Math.min(Math.max(1, current), maxPage);
  });

  readonly paginatedEmployees = computed(() => {
    const page = this.safePage();
    const pageSize = this._listState().pageSize;
    const startIndex = (page - 1) * pageSize;
    return this.sortedEmployees().slice(startIndex, startIndex + pageSize);
  });

  readonly activeFilterCount = computed(() => {
    const { nameQuery, emailQuery, group } = this._listState().filters;
    let count = 0;
    if (nameQuery.trim().length > 0) count++;
    if (emailQuery.trim().length > 0) count++;
    if (group.trim().length > 0) count++;
    return count;
  });

  updateFilters(partial: Partial<EmployeeSearchFilters>): void {
    this._listState.update((state) => ({
      ...state,
      filters: {
        ...state.filters,
        ...partial,
      },
      page: 1,
    }));
  }

  resetFilters(): void {
    this._listState.update((state) => ({
      ...state,
      filters: {
        nameQuery: '',
        emailQuery: '',
        group: '',
      },
      page: 1,
    }));
  }

  toggleSort(column: SortColumn): void {
    this._listState.update((state) => {
      const isSameColumn = state.sortColumn === column;
      return {
        ...state,
        sortColumn: column,
        sortDirection: isSameColumn && state.sortDirection === 'asc' ? 'desc' : 'asc',
        page: 1,
      };
    });
  }

  setPage(page: number): void {
    const clamped = Math.min(Math.max(1, page), this.totalPages());
    this._listState.update((state) => ({
      ...state,
      page: clamped,
    }));
  }

  setPageSize(pageSize: number): void {
    if (pageSize <= 0) {
      return;
    }
    this._listState.update((state) => ({
      ...state,
      pageSize,
      page: 1,
    }));
  }

  addEmployee(payload: NewEmployeePayload): Employee {
    const newEmployee: Employee = {
      ...payload,
      id: `EMP-${String(this.nextSequence++).padStart(4, '0')}`,
    };

    this._employees.update((list) => [newEmployee, ...list]);
    return newEmployee;
  }

  getEmployeeById(id: string): Employee | undefined {
    return this._employees().find((emp) => emp.id === id);
  }

  private compareByColumn(a: Employee, b: Employee, column: SortColumn): number {
    switch (column) {
      case 'firstName':
        return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
      case 'username':
        return a.username.localeCompare(b.username);
      case 'email':
        return a.email.localeCompare(b.email);
      case 'group':
        return a.group.localeCompare(b.group);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'basicSalary':
        return a.basicSalary - b.basicSalary;
      case 'birthDate':
        return a.birthDate.getTime() - b.birthDate.getTime();
    }
  }
}
