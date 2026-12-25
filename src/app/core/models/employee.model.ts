export type EmployeeStatus = 'Active' | 'Probation' | 'Contract' | 'On Leave' | 'Inactive';

export const EMPLOYEE_STATUSES: readonly EmployeeStatus[] = [
  'Active',
  'Probation',
  'Contract',
  'On Leave',
  'Inactive',
];

export const EMPLOYEE_GROUPS: readonly string[] = [
  'Engineering',
  'Product Management',
  'Human Resources',
  'Finance & Accounting',
  'Marketing',
  'Operations',
  'Customer Success',
  'Legal & Compliance',
  'Data & Analytics',
  'Information Security',
];

export interface Employee {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: Date;
  basicSalary: number;
  status: EmployeeStatus;
  group: string;
  description: Date;
}

export type NewEmployeePayload = Omit<Employee, 'id'>;

export interface EmployeeSearchFilters {
  nameQuery: string;
  emailQuery: string;
  group: string;
}

export type SortColumn =
  | 'firstName'
  | 'username'
  | 'email'
  | 'group'
  | 'basicSalary'
  | 'status'
  | 'birthDate';

export type SortDirection = 'asc' | 'desc';

export interface EmployeeListState {
  filters: EmployeeSearchFilters;
  sortColumn: SortColumn;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
}
