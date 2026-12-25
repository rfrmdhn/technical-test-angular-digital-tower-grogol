import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const STRICT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NUMERIC_DOUBLE_PATTERN = /^\d+(\.\d+)?$/;

export function requiredTrimmedValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined) {
      return { required: true };
    }
    if (typeof value === 'string' && value.trim().length === 0) {
      return { required: true };
    }
    return null;
  };
}

export function strictEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (value.length === 0) {
      return null;
    }
    return STRICT_EMAIL_PATTERN.test(value) ? null : { emailFormat: true };
  };
}

export function notFutureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (!raw) {
      return null;
    }

    const parsed = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return { invalidDate: true };
    }

    return parsed.getTime() > Date.now() ? { futureDate: true } : null;
  };
}

export function validDateTimeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (!raw) {
      return null;
    }

    const parsed = raw instanceof Date ? raw : new Date(raw);
    return Number.isNaN(parsed.getTime()) ? { invalidDate: true } : null;
  };
}

export function positiveNumericValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = String(control.value ?? '').trim();
    if (raw.length === 0) {
      return null;
    }

    if (!NUMERIC_DOUBLE_PATTERN.test(raw)) {
      return { invalidNumber: true };
    }

    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      return { minSalary: true };
    }

    return null;
  };
}
