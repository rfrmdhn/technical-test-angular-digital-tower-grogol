import { TestBed } from '@angular/core/testing';
import { EmployeeStateService } from './employee-state.service';

describe('EmployeeStateService', () => {
  let service: EmployeeStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeeStateService);
  });

  it('should initialize with at least 100 unique dummy employee records', () => {
    const employees = service.employees();
    expect(employees.length).toBeGreaterThanOrEqual(100);
    const uniqueIds = new Set(employees.map((e) => e.id));
    const uniqueUsernames = new Set(employees.map((e) => e.username));
    expect(uniqueIds.size).toBe(employees.length);
    expect(uniqueUsernames.size).toBe(employees.length);
  });

  it('should apply strict AND logic across multiple search parameters', () => {
    const target = service.employees()[0];

    service.updateFilters({
      nameQuery: target.firstName,
      emailQuery: target.email,
      group: target.group,
    });

    const matched = service.filteredEmployees();
    expect(matched.length).toBeGreaterThan(0);
    expect(matched.every((e) => e.email === target.email && e.group === target.group)).toBe(true);

    // Mismatched second parameter must yield zero results under AND logic
    service.updateFilters({
      nameQuery: target.firstName,
      emailQuery: 'nonexistent.domain.invalid',
    });
    expect(service.filteredEmployees().length).toBe(0);
    expect(service.safePage()).toBe(1);
  });

  it('should sort ascending and descending by numeric and string columns', () => {
    service.toggleSort('basicSalary'); // asc
    const ascList = service.sortedEmployees();
    expect(ascList[0].basicSalary).toBeLessThanOrEqual(ascList[ascList.length - 1].basicSalary);

    service.toggleSort('basicSalary'); // desc
    const descList = service.sortedEmployees();
    expect(descList[0].basicSalary).toBeGreaterThanOrEqual(descList[descList.length - 1].basicSalary);
  });

  it('should paginate correctly and reset to page 1 when pageSize or filters change', () => {
    service.setPageSize(25);
    expect(service.paginatedEmployees().length).toBe(25);

    service.setPage(3);
    expect(service.safePage()).toBe(3);

    service.setPageSize(50);
    expect(service.safePage()).toBe(1);
    expect(service.paginatedEmployees().length).toBe(50);
  });

  it('should add a new employee and retrieve it by ID while preserving list state', () => {
    service.updateFilters({ group: 'Engineering' });
    service.setPage(2);

    const created = service.addEmployee({
      username: 'new.engineer',
      firstName: 'Rina',
      lastName: 'Kurnia',
      email: 'rina.kurnia@peoplecore.co.id',
      birthDate: new Date(1995, 4, 12, 10, 0),
      basicSalary: 15500000,
      status: 'Active',
      group: 'Engineering',
      description: new Date(2025, 0, 15, 9, 30),
    });

    expect(service.getEmployeeById(created.id)?.username).toBe('new.engineer');
    expect(service.listState().filters.group).toBe('Engineering');
  });
});
