import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { AuthService, HARDCODED_CREDENTIALS } from '../core/services/auth.service';
import { EmployeeStateService } from '../core/services/employee-state.service';
import { NotificationService } from '../core/services/notification.service';
import { LoginComponent } from './auth/login/login';

describe('Application End-to-End Component Flows', () => {
  let router: Router;
  let authService: AuthService;
  let employeeState: EmployeeStateService;
  let notificationService: NotificationService;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
    employeeState = TestBed.inject(EmployeeStateService);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    notificationService.clearAll();
  });

  it('redirects unauthenticated users from /employees to /login and blocks invalid login', async () => {
    const harness = await RouterTestingHarness.create();
    const loginComponent = await harness.navigateByUrl('/employees', LoginComponent);

    expect(router.url).toBe('/login');
    expect(loginComponent).toBeInstanceOf(LoginComponent);

    const el = harness.routeNativeElement as HTMLElement;
    const usernameInput = el.querySelector('#login-username') as HTMLInputElement;
    const passwordInput = el.querySelector('#login-password') as HTMLInputElement;
    usernameInput.value = 'invalid';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'wrong';
    passwordInput.dispatchEvent(new Event('input'));

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();

    expect(authService.isAuthenticated()).toBe(false);
    expect(notificationService.notifications().some((n) => n.type === 'danger')).toBe(true);
  });

  it('renders 120 employees, triggers yellow Edit & red Delete notifications, and preserves state after Detail OK', async () => {
    authService.login(HARDCODED_CREDENTIALS.username, HARDCODED_CREDENTIALS.password);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/employees');
    harness.detectChanges();

    const listEl = harness.routeNativeElement as HTMLElement;
    expect(listEl.textContent).toContain('120');

    const editBtn = listEl.querySelector('.btn-warning-outline') as HTMLButtonElement;
    const deleteBtn = listEl.querySelector('.btn-danger-outline') as HTMLButtonElement;
    editBtn.click();
    deleteBtn.click();

    const toasts = notificationService.notifications();
    expect(toasts.some((n) => n.type === 'warning')).toBe(true);
    expect(toasts.some((n) => n.type === 'danger')).toBe(true);

    employeeState.updateFilters({ nameQuery: 'Aditya', group: 'Engineering' });
    employeeState.setPageSize(25);
    const firstMatch = employeeState.paginatedEmployees()[0];
    expect(firstMatch).toBeTruthy();

    await harness.navigateByUrl(`/employees/${firstMatch.id}`);
    harness.detectChanges();

    const detailEl = harness.routeNativeElement as HTMLElement;
    expect(detailEl.textContent).toContain(firstMatch.firstName);
    expect(detailEl.textContent).toMatch(/Rp\s[\d.]+,\d{2}/);

    const okBtn = detailEl.querySelector('.ok-btn') as HTMLButtonElement;
    okBtn.click();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/employees');
    expect(employeeState.listState().filters.nameQuery).toBe('Aditya');
    expect(employeeState.listState().filters.group).toBe('Engineering');
    expect(employeeState.listState().pageSize).toBe(25);
  });

  it('validates all mandatory Add Employee fields and creates a new employee on valid submit', async () => {
    authService.login(HARDCODED_CREDENTIALS.username, HARDCODED_CREDENTIALS.password);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/employees/add');
    harness.detectChanges();

    const initialCount = employeeState.employees().length;
    const el = harness.routeNativeElement as HTMLElement;
    const formEl = el.querySelector('form') as HTMLFormElement;

    // Empty submit must not add an employee
    formEl.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(employeeState.employees().length).toBe(initialCount);

    const setInput = (selector: string, value: string) => {
      const input = el.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
      input.value = value;
      input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
    };

    setInput('#emp-username', 'sinta.dewi');
    setInput('#emp-email', 'sinta.dewi@peoplecore.co.id');
    setInput('#emp-first-name', 'Sinta');
    setInput('#emp-last-name', 'Dewi');
    setInput('#emp-birth-date', '1994-06-15T09:30');
    setInput('#emp-basic-salary', '14500000');
    setInput('#emp-status', 'Active');
    setInput('#emp-description', '2026-01-10T10:00');

    // Select group via SearchableSelectComponent UI
    const groupTrigger = el.querySelector('#emp-group') as HTMLButtonElement;
    groupTrigger.click();
    harness.detectChanges();
    const groupSearch = el.querySelector('.search-input') as HTMLInputElement;
    groupSearch.value = 'Security';
    groupSearch.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const firstGroupOption = el.querySelector('.option-item') as HTMLElement;
    firstGroupOption.click();
    harness.detectChanges();

    formEl.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();

    expect(employeeState.employees().length).toBe(initialCount + 1);
    expect(employeeState.employees()[0].username).toBe('sinta.dewi');
    expect(employeeState.employees()[0].group).toBe('Information Security');
    expect(notificationService.notifications().some((n) => n.type === 'success')).toBe(true);
    expect(router.url).toBe('/employees');
  });
});
