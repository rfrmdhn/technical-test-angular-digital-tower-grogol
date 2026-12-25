import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  EMPLOYEE_GROUPS,
  EMPLOYEE_STATUSES,
  EmployeeStatus,
} from '../../../core/models/employee.model';
import { IdrCurrencyPipe } from '../../../core/pipes/idr-currency.pipe';
import { EmployeeStateService } from '../../../core/services/employee-state.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  notFutureDateValidator,
  positiveNumericValidator,
  requiredTrimmedValidator,
  strictEmailValidator,
  validDateTimeValidator,
} from '../../../core/validators/employee.validators';
import { SearchableSelectComponent } from '../../../shared/components/searchable-select/searchable-select';

@Component({
  selector: 'app-employee-add',
  imports: [ReactiveFormsModule, RouterLink, SearchableSelectComponent, IdrCurrencyPipe],
  templateUrl: './employee-add.html',
  styleUrl: './employee-add.scss',
})
export class EmployeeAddComponent {
  private readonly fb = inject(FormBuilder);
  private readonly employeeState = inject(EmployeeStateService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly statuses = EMPLOYEE_STATUSES;
  protected readonly groups = EMPLOYEE_GROUPS;
  protected readonly maxBirthDateTime = this.formatDateTimeLocal(new Date());

  protected readonly employeeForm = this.fb.nonNullable.group({
    username: ['', [requiredTrimmedValidator()]],
    firstName: ['', [requiredTrimmedValidator()]],
    lastName: ['', [requiredTrimmedValidator()]],
    email: ['', [requiredTrimmedValidator(), strictEmailValidator()]],
    birthDate: ['', [requiredTrimmedValidator(), notFutureDateValidator()]],
    basicSalary: ['', [requiredTrimmedValidator(), positiveNumericValidator()]],
    status: ['' as '' | EmployeeStatus, [requiredTrimmedValidator()]],
    group: ['', [requiredTrimmedValidator()]],
    description: ['', [requiredTrimmedValidator(), validDateTimeValidator()]],
  });

  protected get parsedSalaryPreview(): number | null {
    const control = this.employeeForm.controls.basicSalary;
    if (control.invalid || !control.value.trim()) {
      return null;
    }
    const parsed = Number(control.value.trim());
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  onSave(): void {
    // Re-evaluate birthDate against current timestamp before saving
    this.employeeForm.controls.birthDate.updateValueAndValidity();

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.notificationService.danger(
        'Validation Error',
        'Please complete all mandatory fields with valid values before saving.'
      );
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const created = this.employeeState.addEmployee({
      username: raw.username.trim(),
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim(),
      birthDate: new Date(raw.birthDate),
      basicSalary: Number(raw.basicSalary.trim()),
      status: raw.status as EmployeeStatus,
      group: raw.group.trim(),
      description: new Date(raw.description),
    });

    this.notificationService.success(
      'Employee Created',
      `${created.firstName} ${created.lastName} (${created.id}) has been added to the directory.`
    );
    this.router.navigate(['/employees']);
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }

  isFieldInvalid(fieldName: keyof typeof this.employeeForm.controls): boolean {
    const control = this.employeeForm.controls[fieldName];
    return control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(fieldName: keyof typeof this.employeeForm.controls): string {
    const control = this.employeeForm.controls[fieldName];
    if (!control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['emailFormat']) {
      return 'Please enter a valid email address (e.g., name@company.com).';
    }
    if (control.errors['futureDate']) {
      return 'Birth date cannot be in the future.';
    }
    if (control.errors['invalidDate']) {
      return 'Please provide a valid date and time.';
    }
    if (control.errors['invalidNumber']) {
      return 'Basic salary must be a valid number (digits and optional decimal point).';
    }
    if (control.errors['minSalary']) {
      return 'Basic salary must be greater than zero.';
    }

    return 'Invalid value.';
  }

  private formatDateTimeLocal(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  }
}
