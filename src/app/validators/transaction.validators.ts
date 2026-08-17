import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Ensures the amount is a strictly positive number */
export function positiveAmountValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null; // let `required` handle empty case
    }
    return Number(value) > 0 ? null : { positiveAmount: true };
  };
}

/** Ensures the date is not set in the future */
export function notFutureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const inputDate = new Date(control.value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return inputDate.getTime() <= today.getTime() ? null : { futureDate: true };
  };
}
