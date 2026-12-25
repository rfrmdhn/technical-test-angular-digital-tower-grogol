import { FormControl } from '@angular/forms';
import {
  notFutureDateValidator,
  positiveNumericValidator,
  requiredTrimmedValidator,
  strictEmailValidator,
} from './employee.validators';

describe('Employee Validators', () => {
  it('should validate trimmed required values', () => {
    const validator = requiredTrimmedValidator();
    expect(validator(new FormControl('   '))).toEqual({ required: true });
    expect(validator(new FormControl('valid'))).toBeNull();
  });

  it('should validate strict email format', () => {
    const validator = strictEmailValidator();
    expect(validator(new FormControl('user@domain.com'))).toBeNull();
    expect(validator(new FormControl('invalid-email'))).toEqual({ emailFormat: true });
    expect(validator(new FormControl('user@localhost'))).toEqual({ emailFormat: true });
  });

  it('should reject future dates and accept past dates', () => {
    const validator = notFutureDateValidator();
    const past = new Date(Date.now() - 86_400_000).toISOString();
    const future = new Date(Date.now() + 86_400_000).toISOString();

    expect(validator(new FormControl(past))).toBeNull();
    expect(validator(new FormControl(future))).toEqual({ futureDate: true });
  });

  it('should accept valid positive numeric strings and reject non-numeric input', () => {
    const validator = positiveNumericValidator();
    expect(validator(new FormControl('12500000'))).toBeNull();
    expect(validator(new FormControl('12500000.75'))).toBeNull();
    expect(validator(new FormControl('12abc'))).toEqual({ invalidNumber: true });
    expect(validator(new FormControl('-500'))).toEqual({ invalidNumber: true });
    expect(validator(new FormControl('0'))).toEqual({ minSalary: true });
  });
});
