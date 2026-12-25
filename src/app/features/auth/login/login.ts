import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, HARDCODED_CREDENTIALS } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { requiredTrimmedValidator } from '../../../core/validators/employee.validators';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  protected readonly demoCredentials = HARDCODED_CREDENTIALS;
  protected readonly showPassword = signal(false);
  protected readonly authError = signal<string | null>(null);

  protected readonly loginForm = this.fb.nonNullable.group({
    username: ['', [requiredTrimmedValidator()]],
    password: ['', [requiredTrimmedValidator()]],
  });

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onSubmit(): void {
    this.authError.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    const isSuccess = this.authService.login(username, password);

    if (isSuccess) {
      this.notificationService.success(
        'Welcome back',
        `Signed in as ${username.trim()}.`
      );
      this.router.navigate(['/employees']);
      return;
    }

    const message = 'Invalid username or password. Please verify your credentials and try again.';
    this.authError.set(message);
    this.notificationService.danger('Authentication Failed', message);
  }

  hasError(controlName: 'username' | 'password'): boolean {
    const control = this.loginForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }
}
