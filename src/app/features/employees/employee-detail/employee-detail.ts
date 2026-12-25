import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { EmployeeStatus } from '../../../core/models/employee.model';
import { DateTimeFormatPipe } from '../../../core/pipes/date-time-format.pipe';
import { IdrCurrencyPipe } from '../../../core/pipes/idr-currency.pipe';
import { EmployeeStateService } from '../../../core/services/employee-state.service';

@Component({
  selector: 'app-employee-detail',
  imports: [IdrCurrencyPipe, DateTimeFormatPipe],
  templateUrl: './employee-detail.html',
  styleUrl: './employee-detail.scss',
})
export class EmployeeDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeState = inject(EmployeeStateService);

  private readonly employeeId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' }
  );

  protected readonly employee = computed(() => {
    const id = this.employeeId();
    return id ? this.employeeState.getEmployeeById(id) : undefined;
  });

  goBack(): void {
    this.router.navigate(['/employees']);
  }

  statusClass(status: EmployeeStatus): string {
    return `status-badge status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  }
}
